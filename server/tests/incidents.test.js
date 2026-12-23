import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';
import { app } from '../src/app.js';

const outage = {
  title: 'Checkout is failing',
  description: 'Customers see an error after paying.',
  service: 'Payments API',
  severity: 'critical',
};

let asha;
let ravi;

async function signUp(name) {
  const agent = request.agent(app);
  const res = await agent
    .post('/api/auth/register')
    .send({ name, email: `${name}@example.com`, password: 'correct-horse' });
  return { agent, id: res.body.user.id };
}

async function report(overrides = {}, user = asha) {
  const res = await user.agent.post('/api/incidents').send({ ...outage, ...overrides });
  expect(res.status).toBe(201);
  return res.body.incident;
}

beforeEach(async () => {
  asha = await signUp('Asha');
  ravi = await signUp('Ravi');
});

describe('access', () => {
  it.each(['/api/incidents', '/api/stats', '/api/users'])('%s needs a login', async (path) => {
    expect((await request(app).get(path)).status).toBe(401);
  });

  it('lists people without their email or password', async () => {
    const { users } = (await asha.agent.get('/api/users')).body;
    expect(users).toEqual([{ id: asha.id, name: 'Asha' }, { id: ravi.id, name: 'Ravi' }]);
  });
});

describe('create and view', () => {
  it('opens an incident with the reporter and a first timeline entry', async () => {
    const incident = await report({ assignee: ravi.id });
    expect(incident).toMatchObject({ ...outage, status: 'open' });
    expect(incident.reporter.name).toBe('Asha');
    expect(incident.assignee.name).toBe('Ravi');
    expect(incident.timeline).toHaveLength(1);

    const res = await ravi.agent.get(`/api/incidents/${incident.id}`);
    expect(res.body.incident.title).toBe(outage.title);
  });

  it('ignores fields the user may not set', async () => {
    const incident = await report({ status: 'resolved', reporter: ravi.id });
    expect(incident.status).toBe('open');
    expect(incident.reporter.id).toBe(asha.id);
  });

  it('reports invalid fields', async () => {
    const res = await asha.agent.post('/api/incidents').send({ title: 'x', severity: 'huge' });
    expect(res.status).toBe(400);
    expect(Object.keys(res.body.error.fields).sort()).toEqual(['description', 'service', 'severity', 'title']);
  });

  it('rejects an assignee who does not exist', async () => {
    const res = await asha.agent
      .post('/api/incidents')
      .send({ ...outage, assignee: '64b000000000000000000000' });
    expect(res.status).toBe(400);
    expect(res.body.error.fields.assignee).toBeDefined();
  });

  it.each(['64b000000000000000000000', 'not-an-id'])('returns 404 for id %s', async (id) => {
    expect((await asha.agent.get(`/api/incidents/${id}`)).status).toBe(404);
  });
});

describe('list', () => {
  it('filters by severity, status and search text', async () => {
    await report();
    await report({ title: 'Slow search (EU)', service: 'Search', severity: 'low' });
    const titles = async (query) =>
      (await asha.agent.get('/api/incidents').query(query)).body.items.map((item) => item.title);

    expect(await titles({ severity: 'low' })).toEqual(['Slow search (EU)']);
    expect(await titles({ status: 'resolved' })).toEqual([]);
    expect(await titles({ search: 'payments' })).toEqual(['Checkout is failing']);
    // Brackets are plain text here, not a pattern.
    expect(await titles({ search: '(eu)' })).toEqual(['Slow search (EU)']);
    expect(await titles({ search: '.*' })).toEqual([]);
  });

  it('returns pages, newest first', async () => {
    for (const n of [1, 2, 3]) await report({ title: `Incident ${n}` });
    const { body } = await asha.agent.get('/api/incidents').query({ limit: 2, page: 2 });
    expect(body).toMatchObject({ total: 3, page: 2, pages: 2 });
    expect(body.items.map((item) => item.title)).toEqual(['Incident 1']);
  });

  it('rejects invalid filters', async () => {
    expect((await asha.agent.get('/api/incidents?page=0')).status).toBe(400);
    expect((await asha.agent.get('/api/incidents?status=open&status=resolved')).status).toBe(400);
  });
});

describe('edit and delete', () => {
  it('changes only the fields that were sent', async () => {
    const { id } = await report({ assignee: ravi.id });
    const res = await ravi.agent.patch(`/api/incidents/${id}`).send({ severity: 'low' });
    expect(res.body.incident).toMatchObject({ severity: 'low', title: outage.title });
    expect(res.body.incident.assignee.name).toBe('Ravi');
  });

  it('can remove the assignee, but not change the status', async () => {
    const { id } = await report({ assignee: ravi.id });
    const cleared = await asha.agent.patch(`/api/incidents/${id}`).send({ assignee: null });
    expect(cleared.body.incident.assignee).toBeNull();
    const status = await asha.agent.patch(`/api/incidents/${id}`).send({ status: 'resolved' });
    expect(status.status).toBe(400);
  });

  it('lets only the reporter delete', async () => {
    const { id } = await report();
    expect((await ravi.agent.delete(`/api/incidents/${id}`)).status).toBe(403);
    expect((await asha.agent.delete(`/api/incidents/${id}`)).status).toBe(204);
    expect((await asha.agent.get(`/api/incidents/${id}`)).status).toBe(404);
  });
});

it('counts active incidents for the dashboard', async () => {
  await report();
  await report({ severity: 'low' });
  const { body } = await asha.agent.get('/api/stats');
  expect(body.active).toBe(2);
  expect(body.byStatus).toEqual({ open: 2, investigating: 0, resolved: 0 });
  expect(body.activeBySeverity).toEqual({ low: 1, medium: 0, high: 0, critical: 1 });
});
