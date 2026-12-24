import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';
import { app } from '../src/app.js';
import { Incident } from '../src/models/Incident.js';

let agent;
let id;

const report = async () =>
  (
    await agent.post('/api/incidents').send({
      title: 'Checkout is failing',
      description: 'Customers see an error after paying.',
      service: 'Payments API',
      severity: 'high',
    })
  ).body.incident.id;
const moveTo = (status, extra = {}) => agent.patch(`/api/incidents/${id}/status`).send({ status, ...extra });
const resolve = () => moveTo('resolved', { resolutionSummary: 'Restarted the worker' });
const addNote = (message) => agent.post(`/api/incidents/${id}/notes`).send({ message });

beforeEach(async () => {
  agent = request.agent(app);
  await agent
    .post('/api/auth/register')
    .send({ name: 'Asha', email: 'asha@example.com', password: 'correct-horse' });
  id = await report();
});

describe('status', () => {
  it('moves from open to investigating to resolved', async () => {
    const started = await moveTo('investigating');
    expect(started.status).toBe(200);
    expect(started.body.incident).toMatchObject({ status: 'investigating', resolvedAt: null });

    const { incident } = (await resolve()).body;
    expect(incident).toMatchObject({ status: 'resolved', resolutionSummary: 'Restarted the worker' });
    expect(Date.parse(incident.resolvedAt)).toBeGreaterThanOrEqual(Date.parse(incident.createdAt));
    expect(incident.timeline.map((entry) => entry.message)).toEqual([
      'Reported the incident',
      'Started investigating',
      'Resolved: Restarted the worker',
    ]);
  });

  it('refuses to skip a step or repeat one', async () => {
    expect((await resolve()).status).toBe(409);
    expect((await moveTo('open')).status).toBe(409);
    const { incident } = (await agent.get(`/api/incidents/${id}`)).body;
    expect(incident.status).toBe('open');
    expect(incident.timeline).toHaveLength(1);
  });

  it('needs a summary to resolve, and a real status', async () => {
    await moveTo('investigating');
    const blank = await moveTo('resolved', { resolutionSummary: '   ' });
    expect(blank.status).toBe(400);
    expect(blank.body.error.fields.resolutionSummary).toBeDefined();
    expect((await moveTo('closed')).status).toBe(400);
  });

  it('clears the resolution but keeps the history when reopened', async () => {
    await moveTo('investigating');
    await resolve();
    const { incident } = (await moveTo('investigating')).body;
    expect(incident).toMatchObject({ status: 'investigating', resolvedAt: null, resolutionSummary: null });
    expect(incident.timeline).toHaveLength(4);
  });

  it('lets only one of two simultaneous changes through', async () => {
    const results = await Promise.all([moveTo('investigating'), moveTo('investigating')]);
    expect(results.map((res) => res.status).sort()).toEqual([200, 409]);
  });
});

describe('notes', () => {
  it('adds a note with its author, leaving the status alone', async () => {
    const res = await addNote('  Logs show a timeout  ');
    expect(res.status).toBe(201);
    expect(res.body.incident.status).toBe('open');
    expect(res.body.incident.timeline.at(-1)).toMatchObject({
      type: 'note',
      message: 'Logs show a timeout',
      author: { name: 'Asha' },
    });
  });

  it('keeps both notes when two arrive together', async () => {
    await Promise.all([addNote('One'), addNote('Two')]);
    const { incident } = (await agent.get(`/api/incidents/${id}`)).body;
    expect(incident.timeline).toHaveLength(3);
  });

  it('rejects empty or long notes, unknown incidents and visitors', async () => {
    expect((await addNote('  ')).status).toBe(400);
    expect((await addNote('x'.repeat(2001))).status).toBe(400);
    expect((await agent.post('/api/incidents/64b000000000000000000000/notes').send({ message: 'Hi' })).status).toBe(404);
    expect((await request(app).post(`/api/incidents/${id}/notes`).send({ message: 'Hi' })).status).toBe(401);
  });
});

it('lists the most recently fixed incident first when showing resolved ones', async () => {
  const older = id;
  const newer = await report();
  for (const incidentId of [newer, older]) {
    id = incidentId;
    await moveTo('investigating');
    await resolve();
  }
  const { items } = (await agent.get('/api/incidents?status=resolved')).body;
  expect(items.map((item) => item.id)).toEqual([older, newer]);
});

it('counts incidents per day in the timezone of the reader', async () => {
  const activity = async (timezone) => (await agent.get('/api/stats').query({ timezone })).body.activity;
  // 20:00 UTC yesterday is already today in India (UTC+5:30).
  const today = new Date().toISOString().slice(0, 10);
  const eveningBefore = new Date(Date.parse(today) - 4 * 60 * 60 * 1000);
  const yesterday = eveningBefore.toISOString().slice(0, 10);
  await Incident.collection.updateMany({}, { $set: { createdAt: eveningBefore } });

  const inUtc = await activity('UTC');
  expect(inUtc).toHaveLength(14);
  expect(inUtc.at(-1)).toEqual({ date: today, reported: 0, resolved: 0 });
  expect(inUtc.find((day) => day.date === yesterday).reported).toBe(1);

  const inIndia = await activity('Asia/Kolkata');
  expect(inIndia.find((day) => day.date === today).reported).toBe(1);
  expect((await agent.get('/api/stats?timezone=Mars/Base')).status).toBe(400);
});

it('averages the time to resolve, using resolved incidents only', async () => {
  const average = async () => (await agent.get('/api/stats')).body.averageResolutionMs;
  expect(await average()).toBeNull();

  // One took 1 hour and the other 3 hours, so the average is 2 hours. The third is still open.
  const hour = 60 * 60 * 1000;
  const start = new Date('2026-01-01T00:00:00Z');
  for (const [incidentId, hours] of [[id, 1], [await report(), 3]]) {
    await Incident.collection.updateOne(
      { _id: (await Incident.findById(incidentId))._id },
      { $set: { status: 'resolved', createdAt: start, resolvedAt: new Date(start.getTime() + hours * hour) } },
    );
  }
  await report();
  expect(await average()).toBe(2 * hour);
});
