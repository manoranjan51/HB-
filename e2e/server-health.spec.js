const { test, expect } = require('@playwright/test');
const app = require('../server/app');

test('health endpoint is reachable and protected routes reject missing tokens', async () => {
  const server = app.listen(0);
  await new Promise((resolve, reject) => {
    server.once('listening', resolve);
    server.once('error', reject);
  });

  try {
    const { port } = server.address();
    const health = await fetch(`http://127.0.0.1:${port}/api/health`);
    expect(health.status).toBe(200);
    await expectHealthJson(health);

    for (const path of ['/api/auth/me', '/api/users/profile', '/api/users']) {
      const protectedResponse = await fetch(`http://127.0.0.1:${port}${path}`);
      expect(protectedResponse.status).toBe(401);
    }
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});

async function expectHealthJson(response) {
  expect(await response.json()).toEqual({ status: 'ok', service: 'api' });
}
