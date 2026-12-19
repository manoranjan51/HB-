const { OAuth2Client } = require('google-auth-library');
const createHttpError = require('../utils/httpError');

const googleClient = new OAuth2Client();
const transientNetworkCodes = new Set([
  'ECONNREFUSED',
  'ECONNRESET',
  'EAI_AGAIN',
  'ENOTFOUND',
  'ETIMEDOUT'
]);

function getAllowedAudiences() {
  const audiences = (process.env.GOOGLE_CLIENT_IDS || '')
    .split(',')
    .map((clientId) => clientId.trim())
    .filter(Boolean);

  if (audiences.length === 0) {
    throw createHttpError(
      503,
      'Google authentication is unavailable until GOOGLE_CLIENT_IDS is configured.'
    );
  }

  return audiences;
}

function validateGoogleIdTokenInput(idToken) {
  if (typeof idToken !== 'string' || idToken.length === 0 || idToken.length > 8192) {
    throw createHttpError(400, 'A valid Google ID token is required.');
  }
}

async function verifyGoogleIdToken(idToken) {
  validateGoogleIdTokenInput(idToken);

  const audiences = getAllowedAudiences();
  let ticket;

  try {
    ticket = await googleClient.verifyIdToken({
      idToken,
      audience: audiences
    });
  } catch (error) {
    if (transientNetworkCodes.has(error.code) || error.response?.status >= 500 || error.response?.status === 429) {
      throw createHttpError(503, 'Google token verification is temporarily unavailable.');
    }

    throw createHttpError(401, 'Google ID token is invalid, expired, or has an unrecognized audience.');
  }

  const payload = ticket.getPayload();

  if (!payload || typeof payload.sub !== 'string' || typeof payload.email !== 'string') {
    throw createHttpError(401, 'Google ID token does not contain a valid user identity.');
  }

  return {
    googleId: payload.sub,
    email: payload.email,
    emailVerified: payload.email_verified === true,
    name: typeof payload.name === 'string' ? payload.name.trim() : '',
    profilePicture: typeof payload.picture === 'string' ? payload.picture : ''
  };
}

module.exports = { validateGoogleIdTokenInput, verifyGoogleIdToken };
