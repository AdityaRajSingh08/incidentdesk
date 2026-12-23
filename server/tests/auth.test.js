import jwt from 'jsonwebtoken';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { app } from '../src/app.js';
import { env } from '../src/config/env.js';
import { User } from '../src/models/User.js';

const asha = { name: 'Asha Rao', email: 'asha@example.com', password: 'correct-horse' };

const register = (body = asha) => request(app).post('/api/auth/register').send(body);
const login = (body) => request(app).post('/api/auth/login').send(body);

describe('register', () => {
  it('creates an account, starts a session and never returns the password', async () => {
    const agent = request.agent(app);
    const res = await agent.post('/api/auth/register').send(asha);

    expect(res.status).toBe(201);
    expect(res.body.user).toEqual({ id: expect.any(String), name: asha.name, email: asha.email });
    expect(res.headers['set-cookie'][0]).toMatch(/HttpOnly/i);
    expect(res.headers['set-cookie'][0]).toMatch(/SameSite=Lax/i);
    expect((await agent.get('/api/auth/me')).status).toBe(200);
  });

  it('stores a hash instead of the password', async () => {
    await register();
    const user = await User.findOne({ email: asha.email }).select('+passwordHash');
    expect(user.passwordHash).toMatch(/^\$2/);
    expect(user.passwordHash).not.toContain(asha.password);
  });

  it('rejects a duplicate email, ignoring case and spaces', async () => {
    await register();
    const res = await register({ ...asha, email: '  ASHA@example.com ' });
    expect(res.status).toBe(409);
    expect(res.body.error.fields.email).toBeDefined();
  });

  it('creates only one account when two requests arrive together', async () => {
    const results = await Promise.all([register(), register()]);
    expect(results.map((r) => r.status).sort()).toEqual([201, 409]);
    expect(await User.countDocuments()).toBe(1);
  });

  it('reports every invalid field', async () => {
    const res = await register({ name: 'A', email: 'nope', password: 'short' });
    expect(res.status).toBe(400);
    expect(Object.keys(res.body.error.fields).sort()).toEqual(['email', 'name', 'password']);
  });

  it('rejects passwords longer than bcrypt can use', async () => {
    expect((await register({ ...asha, password: 'x'.repeat(73) })).status).toBe(400);
  });

  it('handles a missing body and broken JSON', async () => {
    expect((await request(app).post('/api/auth/register')).status).toBe(400);
    const broken = await request(app)
      .post('/api/auth/register')
      .set('Content-Type', 'application/json')
      .send('{"name":');
    expect(broken.status).toBe(400);
    expect(broken.body.error.message).toMatch(/JSON/);
  });
});

describe('login', () => {
  it('accepts the correct password', async () => {
    await register();
    const res = await login({ email: asha.email, password: asha.password });
    expect(res.status).toBe(200);
    expect(res.body.user.email).toBe(asha.email);
    expect(res.body.user.passwordHash).toBeUndefined();
  });

  it('gives the same answer for a wrong password and an unknown email', async () => {
    await register();
    const wrong = await login({ email: asha.email, password: 'wrong-password' });
    const unknown = await login({ email: 'nobody@example.com', password: 'wrong-password' });
    expect(wrong.status).toBe(401);
    expect(unknown.status).toBe(401);
    expect(unknown.body).toEqual(wrong.body);
  });

  it('rejects a database query sent in place of a password', async () => {
    await register();
    const res = await login({ email: asha.email, password: { $ne: null } });
    expect(res.status).toBe(400);
  });
});

describe('session', () => {
  const me = (token) => request(app).get('/api/auth/me').set('Cookie', `token=${token}`);

  it('blocks requests without a login', async () => {
    expect((await request(app).get('/api/auth/me')).status).toBe(401);
  });

  it('ends on logout', async () => {
    const agent = request.agent(app);
    await agent.post('/api/auth/register').send(asha);
    expect((await agent.post('/api/auth/logout')).status).toBe(204);
    expect((await agent.get('/api/auth/me')).status).toBe(401);
  });

  it('rejects forged and expired tokens', async () => {
    const { id } = (await register()).body.user;
    const forged = jwt.sign({}, 'a-different-secret', { subject: id });
    const expired = jwt.sign({}, env.jwtSecret, { subject: id, expiresIn: -10 });
    expect((await me(forged)).status).toBe(401);
    expect((await me(expired)).status).toBe(401);
  });

  it('rejects a token whose user no longer exists', async () => {
    const { id } = (await register()).body.user;
    await User.deleteMany({});
    expect((await me(jwt.sign({}, env.jwtSecret, { subject: id }))).status).toBe(401);
  });
});

it('returns the standard error format for unknown routes', async () => {
  const agent = request.agent(app);
  await agent.post('/api/auth/register').send(asha);
  const res = await agent.get('/api/nope');
  expect(res.status).toBe(404);
  expect(res.body).toEqual({ error: { message: 'Route not found', fields: {} } });
});
