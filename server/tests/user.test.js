const assert = require('node:assert/strict');
const test = require('node:test');
const User = require('../models/User');

test('normalizes an allowed email and defaults new users to the user role', async () => {
  const user = new User({
    name: 'HB+ Employee',
    email: 'EMPLOYEE@hbplus.fit',
    googleId: 'google-user-123'
  });

  await user.validate();
  assert.equal(user.email, 'employee@hbplus.fit');
  assert.equal(user.role, 'user');
  assert.equal(user.profilePicture, '');
});

test('rejects emails outside the exact @hbplus.fit domain', async () => {
  const rejectedEmails = [
    'employee@hbplus.fit',
    'employee@evil-hbplus.fit',
    'employee@hbplus.fit.evil'
  ];

  for (const email of rejectedEmails) {
    const user = new User({
      name: 'Unauthorized User',
      email,
      googleId: 'google-user-123'
    });

    await assert.rejects(
      user.validate(),
      (error) => Boolean(error.errors.email),
      `${email} should be rejected`
    );
  }
});

test('declares unique email and Google ID indexes with timestamp fields', () => {
  assert.equal(User.schema.path('email').options.unique, true);
  assert.equal(User.schema.path('googleId').options.unique, true);
  assert.equal(User.schema.options.timestamps, true);
});
