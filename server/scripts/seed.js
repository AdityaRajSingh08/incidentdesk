// Fills an empty database with sample incidents: npm run seed
// It never deletes anything, and stops if there are incidents already.
import { connectDatabase, disconnectDatabase } from '../src/config/db.js';
import { env } from '../src/config/env.js';
import { Incident } from '../src/models/Incident.js';
import { User } from '../src/models/User.js';
import { registerUser } from '../src/services/authService.js';

const HOUR = 60 * 60 * 1000;
const PASSWORD = 'demo-pass-123';
const PEOPLE = [
  { name: 'Asha Rao', email: 'demo@example.com' },
  { name: 'Ravi Mehta', email: 'ravi@example.com' },
  { name: 'Meera Iyer', email: 'meera@example.com' },
];

// [title, service, severity, reported hours ago, hours to fix, status, description or fix]
const SAMPLES = [
  ['Checkout returns an error', 'Payments API', 'critical', 2, null, 'investigating', 'Customers see an error after paying. About one in five orders is affected.'],
  ['Product images fail to load', 'CDN', 'high', 5, null, 'investigating', 'Pictures show a broken icon for visitors in Europe.'],
  ['Nightly backup did not run', 'Backups', 'high', 9, null, 'open', 'No backup file was created last night.'],
  ['Search shows old results', 'Search', 'medium', 20, null, 'open', 'New products do not appear in search.'],
  ['Wrong price on the plans page', 'Website', 'low', 30, null, 'open', 'The yearly plan shows the monthly price.'],
  ['Login page is slow', 'Auth service', 'medium', 28, 3, 'resolved', 'Raised the database connection limit.'],
  ['Emails arrive late', 'Notifications', 'medium', 50, 6, 'resolved', 'Restarted the stuck email worker.'],
  ['API returns 502 errors', 'Gateway', 'critical', 74, 1, 'resolved', 'Rolled back the last deployment.'],
  ['Disk almost full', 'Primary database', 'high', 98, 4, 'resolved', 'Archived old logs and added a disk alert.'],
  ['Certificate about to expire', 'Website', 'high', 122, 2, 'resolved', 'Renewed it and turned on automatic renewal.'],
  ['Reports page times out', 'Reporting', 'medium', 126, 20, 'resolved', 'Added a missing database index.'],
  ['Webhooks sent twice', 'Integrations', 'medium', 170, 9, 'resolved', 'Each event is now checked before it is sent.'],
  ['Mobile menu does not open', 'Website', 'low', 194, 26, 'resolved', 'Fixed a script error on small screens.'],
  ['Cache server restarted', 'Cache', 'high', 218, 1, 'resolved', 'Increased its memory limit.'],
  ['Wrong tax on invoices', 'Billing', 'critical', 242, 5, 'resolved', 'Corrected the tax table and sent new invoices.'],
  ['Slow builds', 'CI pipeline', 'low', 290, 30, 'resolved', 'Turned on dependency caching.'],
];

function buildIncident([title, service, severity, hoursAgo, hoursToFix, status, text], index, users) {
  const createdAt = new Date(Date.now() - hoursAgo * HOUR);
  const after = (hours) => new Date(createdAt.getTime() + hours * HOUR);
  const reporter = users[index % users.length]._id;
  const worker = users[(index + 1) % users.length]._id;
  const resolved = status === 'resolved';

  const timeline = [{ type: 'created', status: 'open', message: 'Reported the incident', author: reporter, createdAt }];
  if (status !== 'open') {
    timeline.push(
      { type: 'status', status: 'investigating', message: 'Started investigating', author: worker, createdAt: after(0.2) },
      { type: 'note', message: 'Checking the logs and recent changes.', author: worker, createdAt: after(0.4) },
    );
  }
  if (resolved) {
    timeline.push({ type: 'status', status, message: `Resolved: ${text}`, author: worker, createdAt: after(hoursToFix) });
  }

  return {
    title,
    service,
    severity,
    status,
    description: resolved ? `Sample incident: ${title}.` : text,
    reporter,
    assignee: status === 'open' ? null : worker,
    resolutionSummary: resolved ? text : null,
    resolvedAt: resolved ? after(hoursToFix) : null,
    timeline,
    createdAt,
    updatedAt: timeline.at(-1).createdAt,
  };
}

async function seed() {
  if (env.isProduction) throw new Error('Sample accounts have a public password, so they are not allowed in production.');
  await connectDatabase(env.mongoUri);
  if (await Incident.exists({})) {
    console.log('This database already has incidents, so nothing was added.');
    return;
  }
  const users = [];
  for (const person of PEOPLE) {
    const existing = await User.findOne({ email: person.email });
    users.push(existing ?? (await registerUser({ ...person, password: PASSWORD })));
  }
  // timestamps: false keeps the dates above instead of using the current time.
  const incidents = SAMPLES.map((sample, index) => buildIncident(sample, index, users));
  await Incident.insertMany(incidents, { timestamps: false });
  console.log(`Added ${incidents.length} incidents. Log in with ${PEOPLE[0].email} and ${PASSWORD}`);
}

try {
  await seed();
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  await disconnectDatabase();
}
