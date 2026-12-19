const assert = require('node:assert/strict');
const test = require('node:test');
const adminMiddleware = require('../middleware/adminMiddleware');

test('admin middleware rejects requests without an admin role', () => {
  const nextErrors = [];

  adminMiddleware(
    { user: { role: 'user' } },
    {},
    (error) => nextErrors.push(error)
  );

  assert.equal(nextErrors.length, 1);
  assert.equal(nextErrors[0].status, 403);
});

test('admin middleware allows requests for an admin user', () => {
  let nextCalled = false;

  adminMiddleware(
    { user: { role: 'admin' } },
    {},
    (error) => {
      assert.equal(error, undefined);
      nextCalled = true;
    }
  );

  assert.equal(nextCalled, true);
});
