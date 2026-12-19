const assert = require('node:assert/strict');
const test = require('node:test');
const connectToDatabase = require('../config/db');

test('requires MONGODB_URI before attempting a connection', async () => {
  const configuredUri = process.env.MONGODB_URI;
  delete process.env.MONGODB_URI;

  try {
    await assert.rejects(
      connectToDatabase(),
      /MONGODB_URI is required/
    );
  } finally {
    if (configuredUri === undefined) {
      delete process.env.MONGODB_URI;
    } else {
      process.env.MONGODB_URI = configuredUri;
    }
  }
});
