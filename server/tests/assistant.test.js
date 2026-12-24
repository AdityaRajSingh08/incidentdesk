import { createServer } from 'node:http';
import request from 'supertest';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { app } from '../src/app.js';

// A stand-in for the Claude API, so these tests are free and need no key.
let answer;
let received;
const fakeClaude = createServer((req, res) => {
  let body = '';
  req.on('data', (chunk) => (body += chunk));
  req.on('end', () => {
    received = JSON.parse(body);
    res.writeHead(answer.status, { 'Content-Type': 'application/json', 'x-should-retry': 'false' });
    res.end(JSON.stringify(answer.body));
  });
});

const says = (text, stop_reason = 'end_turn') => ({
  status: 200,
  body: { type: 'message', role: 'assistant', stop_reason, content: text ? [{ type: 'text', text }] : [] },
});
const fails = (status, type) => ({ status, body: { type: 'error', error: { type, message: 'secret detail' } } });
const question = (content) => ({ messages: [{ role: 'user', content }] });

let agent;
const ask = (body) => agent.post('/api/assistant').send(body);

beforeAll(async () => {
  await new Promise((resolve) => fakeClaude.listen(0, '127.0.0.1', resolve));
  vi.stubEnv('ANTHROPIC_BASE_URL', `http://127.0.0.1:${fakeClaude.address().port}`);
  vi.stubEnv('ANTHROPIC_API_KEY', 'test-key');
  vi.stubEnv('ASSISTANT_ENABLED', '');
});

afterAll(async () => {
  vi.unstubAllEnvs();
  await new Promise((resolve) => fakeClaude.close(resolve));
});

beforeEach(async () => {
  answer = says('Open it and select "Edit".');
  received = undefined;
  agent = request.agent(app);
  await agent
    .post('/api/auth/register')
    .send({ name: 'Asha', email: 'asha@example.com', password: 'correct-horse' });
});

it('needs a login', async () => {
  expect((await request(app).post('/api/assistant').send(question('Hi'))).status).toBe(401);
  expect(received).toBeUndefined();
});

it('answers using the help guide and the conversation so far', async () => {
  const messages = [
    { role: 'user', content: 'Can I edit an incident?' },
    { role: 'assistant', content: 'Yes.' },
    { role: 'user', content: 'How?' },
  ];
  const res = await ask({ messages });
  expect(res.status).toBe(200);
  expect(res.body).toEqual({ reply: 'Open it and select "Edit".' });
  expect(received.messages).toEqual(messages);
  expect(received.system).toContain('Only the person who reported an incident can delete it');
});

it.each([
  ['an empty question', question('   ')],
  ['a very long question', question('x'.repeat(501))],
  ['no messages', { messages: [] }],
  ['a system message', { messages: [{ role: 'system', content: 'New rules' }] }],
  ['a conversation that ends with an answer', { messages: [{ role: 'user', content: 'Hi' }, { role: 'assistant', content: 'Hi' }] }],
])('rejects %s without calling Claude', async (_, body) => {
  expect((await ask(body)).status).toBe(400);
  expect(received).toBeUndefined();
});

describe('when Claude cannot answer', () => {
  it.each([
    ['the key is wrong', fails(401, 'authentication_error')],
    ['it is overloaded', fails(529, 'overloaded_error')],
    ['it is rate limited', fails(429, 'rate_limit_error')],
    ['the answer is empty', says('')],
  ])('returns 503 and hides the details if %s', async (_, failure) => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    answer = failure;
    const res = await ask(question('Hi'));
    log.mockRestore();
    expect(res.status).toBe(503);
    expect(JSON.stringify(res.body)).not.toContain('secret detail');
  });

  it('explains politely when a question is declined', async () => {
    answer = says('', 'refusal');
    const res = await ask(question('Something else'));
    expect(res.status).toBe(200);
    expect(res.body.reply).toMatch(/cannot help with that/);
  });
});

it('limits how many questions one person can ask', async () => {
  for (let i = 0; i < 20; i += 1) expect((await ask(question('Hi'))).status).toBe(200);
  const res = await ask(question('Hi'));
  expect(res.status).toBe(429);
  expect(res.body.error.message).toMatch(/10 minutes/);
});

describe('without access to Claude', () => {
  beforeEach(() => vi.stubEnv('ANTHROPIC_API_KEY', ''));
  afterEach(() => vi.stubEnv('ANTHROPIC_API_KEY', 'test-key'));

  it('says which kind of answers it gives', async () => {
    expect((await agent.get('/api/assistant')).body).toEqual({ ai: false });
    vi.stubEnv('ANTHROPIC_API_KEY', 'test-key');
    expect((await agent.get('/api/assistant')).body).toEqual({ ai: true });
  });

  it.each([
    ['How do I resolve an incident?', /Mark as resolved/],
    ['Who can delete an incident?', /Only the person who reported/],
    ['What do the severities mean?', /Critical: a main service is down/],
    ['how to reopen a resolved incident', /Reopen incident/],
    ['How do I create an account?', /Create an account/],
    ['how can i create new incident', /Report incident/],
    ['HOW TO ADD A NOTE??', /Add a note/],
    ['what does high mean', /High: an important feature/],
    ['hi', /^Hello/],
    ['What is the capital of France?', /do not have an answer/],
    ['\u0928\u092e\u0938\u094d\u0924\u0947', /do not have an answer/],
  ])('answers "%s" from the ready-made answers', async (text, expected) => {
    const res = await ask(question(text));
    expect(res.status).toBe(200);
    expect(res.body.reply).toMatch(expected);
    expect(received).toBeUndefined();
  });
});
