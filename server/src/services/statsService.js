import { Incident, SEVERITIES, STATUSES } from '../models/Incident.js';

const zeroes = (names) => Object.fromEntries(names.map((name) => [name, 0]));

export async function getStats() {
  const [groups, [resolution]] = await Promise.all([
    Incident.aggregate([
      { $group: { _id: { status: '$status', severity: '$severity' }, count: { $sum: 1 } } },
    ]),
    // Subtracting two dates gives milliseconds.
    Incident.aggregate([
      { $match: { status: 'resolved' } },
      { $group: { _id: null, average: { $avg: { $subtract: ['$resolvedAt', '$createdAt'] } } } },
    ]),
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
  };
}
