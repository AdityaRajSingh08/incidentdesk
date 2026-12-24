import { Incident } from '../models/Incident.js';
import { User } from '../models/User.js';
import { AppError } from '../utils/AppError.js';

// Which statuses each status can move to.
const TRANSITIONS = {
  open: ['investigating'],
  investigating: ['resolved'],
  resolved: ['investigating'],
};

const PEOPLE = [
  { path: 'reporter', select: 'name' },
  { path: 'assignee', select: 'name' },
];
const DETAILS = [...PEOPLE, { path: 'timeline.author', select: 'name' }];

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

async function assertAssigneeExists(assignee) {
  if (assignee && !(await User.exists({ _id: assignee }))) {
    throw new AppError(400, 'Please check the highlighted fields', {
      assignee: 'Choose a person from the list',
    });
  }
}

export async function listIncidents({ search, status, severity, page, limit }) {
  const filter = {};
  if (status) filter.status = status;
  if (severity) filter.severity = severity;
  if (search) {
    const pattern = new RegExp(escapeRegex(search), 'i');
    filter.$or = [{ title: pattern }, { service: pattern }];
  }

  // Newest first. For resolved incidents that means the most recently fixed.
  const newest = status === 'resolved' ? 'resolvedAt' : 'createdAt';

  const [items, total] = await Promise.all([
    Incident.find(filter)
      .select('-timeline -description')
      .sort({ [newest]: -1, _id: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate(PEOPLE),
    Incident.countDocuments(filter),
  ]);
  return { items, total, page, pages: Math.max(1, Math.ceil(total / limit)) };
}

export async function getIncident(id) {
  const incident = await Incident.findById(id).populate(DETAILS);
  if (!incident) throw new AppError(404, 'Incident not found');
  return incident;
}

export async function createIncident(data, user) {
  await assertAssigneeExists(data.assignee);
  const incident = await Incident.create({
    ...data,
    reporter: user._id,
    timeline: [{ type: 'created', message: 'Reported the incident', status: 'open', author: user._id }],
  });
  return incident.populate(DETAILS);
}

export async function updateIncident(id, changes) {
  await assertAssigneeExists(changes.assignee);
  const incident = await Incident.findByIdAndUpdate(id, { $set: changes }, { returnDocument: 'after' });
  if (!incident) throw new AppError(404, 'Incident not found');
  return incident.populate(DETAILS);
}

export async function changeStatus(id, { status, resolutionSummary }, user) {
  const current = await getIncident(id);
  if (!TRANSITIONS[current.status].includes(status)) {
    throw new AppError(409, `This incident is ${current.status}, so it cannot move to ${status}`);
  }

  const resolving = status === 'resolved';
  const reopening = current.status === 'resolved';
  let message = 'Started investigating';
  if (resolving) message = `Resolved: ${resolutionSummary}`;
  if (reopening) message = 'Reopened the incident';

  // Matching on the old status means that if two people act at once, only one succeeds.
  const updated = await Incident.findOneAndUpdate(
    { _id: id, status: current.status },
    {
      $set: {
        status,
        resolutionSummary: resolving ? resolutionSummary : null,
        resolvedAt: resolving ? new Date() : null,
      },
      $push: { timeline: { type: 'status', message, status, author: user._id } },
    },
    { returnDocument: 'after' },
  );
  if (!updated) throw new AppError(409, 'Someone else just changed this incident. Please try again.');
  return updated.populate(DETAILS);
}

export async function addNote(id, { message }, user) {
  // $push adds to the end, so two notes sent together are both kept.
  const incident = await Incident.findByIdAndUpdate(
    id,
    { $push: { timeline: { type: 'note', message, author: user._id } } },
    { returnDocument: 'after' },
  );
  if (!incident) throw new AppError(404, 'Incident not found');
  return incident.populate(DETAILS);
}

export async function deleteIncident(id, user) {
  const incident = await Incident.findById(id);
  if (!incident) throw new AppError(404, 'Incident not found');
  if (!incident.reporter.equals(user._id)) {
    throw new AppError(403, 'Only the person who reported an incident can delete it');
  }
  await incident.deleteOne();
}
