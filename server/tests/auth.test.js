const assert = require('node:assert/strict');
const { randomBytes } = require('node:crypto');
const test = require('node:test');
const RevokedToken = require('../models/RevokedToken');
const { verifyGoogleIdToken } = require('../services/googleAuthService');
const {
  assertJwtConfiguration,
  generateToken,
  verifyToken
} = require('../utils/generateToken');

test('requires Google client IDs before verifying a provider token', async () => {
  const configuredClientIds = process.env.GOOGLE_CLIENT_IDS;
  delete process.env.GOOGLE_CLIENT_IDS;

  try {
    await assert.rejects(
      verifyGoogleIdToken('provider-token'),
      (error) => error.status === 503
    );
  } finally {
    if (configuredClientIds === undefined) {
      delete process.env.GOOGLE_CLIENT_IDS;
    } else {
      process.env.GOOGLE_CLIENT_IDS = configuredClientIds;
    }
  }
});

test('signs and verifies short-lived application tokens with required claims', () => {
  const configuredSecret = process.env.JWT_SECRET;
  process.env.JWT_SECRET = randomBytes(32).toString('base64url');

  try {
    const token = generateToken('test-user-id');
    const claims = verifyToken(token);

    assert.equal(claims.sub, 'test-user-id');
    assert.equal(typeof claims.jti, 'string');
    assert.equal(typeof claims.exp, 'number');
    assert.throws(
      () => verifyToken(`${token}tampered`),
      (error) => error.status === 401
    );
  } finally {
    if (configuredSecret === undefined) {
      delete process.env.JWT_SECRET;
    } else {
      process.env.JWT_SECRET = configuredSecret;
    }
  }
});

test('rejects missing or short JWT secrets before issuing sessions', () => {
  const configuredSecret = process.env.JWT_SECRET;

  try {
    delete process.env.JWT_SECRET;
    assert.throws(
      assertJwtConfiguration,
      (error) => error.status === 503 && /at least 32 bytes/.test(error.message)
    );

    process.env.JWT_SECRET = 'too-short';
    assert.throws(
      assertJwtConfiguration,
      (error) => error.status === 503 && /at least 32 bytes/.test(error.message)
    );
  } finally {
    if (configuredSecret === undefined) {
      delete process.env.JWT_SECRET;
    } else {
      process.env.JWT_SECRET = configuredSecret;
    }
  }
});

test('revocation schema expires entries after the JWT expiration time', () => {
  assert.equal(RevokedToken.schema.path('jti').options.unique, true);
  assert.equal(RevokedToken.schema.path('expiresAt').options.expires, 0);
});
