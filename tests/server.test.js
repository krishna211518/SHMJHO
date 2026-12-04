'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { createServer } = require('../server.js');

const originalKey = process.env.AI_API_KEY;
const originalModel = process.env.AI_MODEL;
delete process.env.AI_API_KEY;
delete process.env.AI_MODEL;

const server = createServer();
let origin;

test.before(async () => {
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  origin = 'http://127.0.0.1:' + server.address().port;
});

test.after(async () => {
  await new Promise((resolve, reject) => server.close(err => err ? reject(err) : resolve()));
  if (originalKey === undefined) delete process.env.AI_API_KEY;
  else process.env.AI_API_KEY = originalKey;
  if (originalModel === undefined) delete process.env.AI_MODEL;
  else process.env.AI_MODEL = originalModel;
});

test('health endpoint reports AI setup state without exposing secrets', async () => {
  const response = await fetch(origin + '/api/health');
  const body = await response.json();
  assert.equal(response.status, 200);
  assert.deepEqual(body, { ok: true, aiConfigured: false });
});

test('static homepage is served', async () => {
  const response = await fetch(origin + '/');
  assert.equal(response.status, 200);
  assert.match(response.headers.get('content-type'), /text\/html/);
});

test('chat endpoint explains when provider credentials are not configured', async () => {
  const response = await fetch(origin + '/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ messages: [{ role: 'user', content: 'Hello' }] })
  });
  const body = await response.json();
  assert.equal(response.status, 503);
  assert.match(body.error, /not configured/i);
});

test('chat endpoint rejects invalid message roles before contacting provider', async () => {
  process.env.AI_API_KEY = 'test-only-key';
  process.env.AI_MODEL = 'test-only-model';
  const response = await fetch(origin + '/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ messages: [{ role: 'system', content: 'not allowed' }] })
  });
  assert.equal(response.status, 400);
  assert.match((await response.json()).error, /Invalid message format/i);
  delete process.env.AI_API_KEY;
  delete process.env.AI_MODEL;
});

test('chat endpoint rejects empty message content', async () => {
  process.env.AI_API_KEY = 'test-only-key';
  process.env.AI_MODEL = 'test-only-model';
  const response = await fetch(origin + '/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ messages: [{ role: 'user', content: '   ' }] })
  });
  assert.equal(response.status, 400);
  assert.match((await response.json()).error, /1–4000 characters/i);
  delete process.env.AI_API_KEY;
  delete process.env.AI_MODEL;
});

test('unsupported HTTP methods are rejected', async () => {
  const response = await fetch(origin + '/api/chat', { method: 'DELETE' });
  assert.equal(response.status, 405);
});
