import { Incident, SEVERITIES, STATUSES } from '../models/Incident.js';

const ACTIVITY_DAYS = 14;
const DAY_MS = 24 * 60 * 60 * 1000;

const zeroes = (names) => Object.fromEntries(names.map((name) => [name, 0]));

// The last 14 dates in the reader's timezone, oldest first, such as "2026-01-31".
function recentDays(timezone) {
  const today = new Intl.DateTimeFormat('en-CA', {
    timeZone: timezone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
  return Array.from({ length: ACTIVITY_DAYS }, (_, index) => {
    const daysAgo = ACTIVITY_DAYS - 1 - index;
    return new Date(Date.parse(today) - daysAgo * DAY_MS).toISOString().slice(0, 10);
  });
}

// Counts incidents per day, using the date in `field` (createdAt or resolvedAt).
async function countPerDay(field, days, timezone) {
  // One extra day, because a local day can start before the same day in UTC.
  const since = new Date(Date.parse(days[0]) - DAY_MS);
  const day = { $dateToString: { date: `$${field}`, format: '%Y-%m-%d', timezone } };
  const rows = await Incident.aggregate([
    { $match: { [field]: { $gte: since } } },
    { $group: { _id: day, count: { $sum: 1 } } },
  ]);
  return new Map(rows.map((row) => [row._id, row.count]));
}

export async function getStats({ timezone }) {
  const days = recentDays(timezone);
  const [groups, [resolution], reported, resolved] = await Promise.all([
    Incident.aggregate([
      { $group: { _id: { status: '$status', severity: '$severity' }, count: { $sum: 1 } } },
    ]),
    // Subtracting two dates gives milliseconds.
    Incident.aggregate([
      { $match: { status: 'resolved' } },
      { $group: { _id: null, average: { $avg: { $subtract: ['$resolvedAt', '$createdAt'] } } } },
    ]),
    countPerDay('createdAt', days, timezone),
    countPerDay('resolvedAt', days, timezone),
  ]);

  const byStatus = zeroes(STATUSES);
  const activeBySeverity = zeroes(SEVERITIES);
  for (const { _id, count } of groups) {
    byStatus[_id.status] += count;
    if (_id.status !== 'resolved') activeBySeverity[_id.severity] += count;
  }
  return {
    active: byStatus.open + byStatus.investigating,
    byStatus,
    activeBySeverity,
    averageResolutionMs: resolution?.average ?? null, // null until something is resolved
    activity: days.map((date) => ({
      date,
      reported: reported.get(date) ?? 0,
      resolved: resolved.get(date) ?? 0,
    })),
  };
}
