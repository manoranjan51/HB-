const assert = require('node:assert/strict');
const { once } = require('node:events');
const test = require('node:test');
const app = require('../app');

test('health endpoint remains available from the Express app', async (context) => {
  const server = app.listen(0);
  await once(server, 'listening');
  context.after(() => new Promise((resolve) => server.close(resolve)));

  const { port } = server.address();
  const response = await fetch(`http://127.0.0.1:${port}/api/health`);

  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { status: 'ok', service: 'api' });
});

test('authentication and profile endpoints reject requests without a bearer token', async (context) => {
  const server = app.listen(0);
  await once(server, 'listening');
  context.after(() => new Promise((resolve) => server.close(resolve)));

  const { port } = server.address();

  for (const path of ['/api/auth/me', '/api/users/profile']) {
    const response = await fetch(`http://127.0.0.1:${port}${path}`);
    assert.equal(response.status, 401);
  }
});

test('Google login rejects a submitted email when an ID token is absent', async (context) => {
  const server = app.listen(0);
  await once(server, 'listening');
  context.after(() => new Promise((resolve) => server.close(resolve)));

  const { port } = server.address();
  const response = await fetch(`http://127.0.0.1:${port}/api/auth/google`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ email: 'employee@hbplus.fit' })
  });

  assert.equal(response.status, 400);
  assert.deepEqual(await response.json(), { error: 'A valid Google ID token is required.' });
});

test('admin user listing rejects requests without a bearer token', async (context) => {
  const server = app.listen(0);
  await once(server, 'listening');
  context.after(() => new Promise((resolve) => server.close(resolve)));

  const { port } = server.address();
  const response = await fetch(`http://127.0.0.1:${port}/api/users`);

  assert.equal(response.status, 401);
});
