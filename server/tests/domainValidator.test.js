const assert = require('node:assert/strict');
const test = require('node:test');
const isAllowedEmailDomain = require('../utils/domainValidator');

test('accepts only email addresses in the exact hbplus.fit domain', () => {
  assert.equal(isAllowedEmailDomain('employee@hbplus.fit'), true);
  assert.equal(isAllowedEmailDomain('EMPLOYEE@hbplus.fit'), true);

  for (const email of [
    'employee@hbplus.fit',
    'employee@evil-hbplus.fit',
    'employee@hbplus.fit.evil',
    'employee@@hbplus.fit',
    'employee @hbplus.fit'
  ]) {
    assert.equal(isAllowedEmailDomain(email), false, `${email} should be rejected`);
  }
});
