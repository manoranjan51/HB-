const { randomUUID } = require('node:crypto');
const jwt = require('jsonwebtoken');
const createHttpError = require('./httpError');

const TOKEN_ISSUER = 'hbplus-auth-api';
const TOKEN_AUDIENCE = 'hbplus-auth-client';
const TOKEN_LIFETIME = '1h';

function getJwtSecret() {
  const secret = process.env.JWT_SECRET;

  if (typeof secret !== 'string' || Buffer.byteLength(secret, 'utf8') < 32) {
    throw createHttpError(
      503,
      'JWT_SECRET must be configured with at least 32 bytes before authentication is available.'
    );
  }

  return secret;
}

function generateToken(userId) {
  return jwt.sign(
    { sub: String(userId) },
    getJwtSecret(),
    {
      algorithm: 'HS256',
      audience: TOKEN_AUDIENCE,
      expiresIn: TOKEN_LIFETIME,
      issuer: TOKEN_ISSUER,
      jwtid: randomUUID()
    }
  );
}

function assertJwtConfiguration() {
  getJwtSecret();
}

function verifyToken(token) {
  const secret = getJwtSecret();
  let claims;

  try {
    claims = jwt.verify(token, secret, {
      algorithms: ['HS256'],
      audience: TOKEN_AUDIENCE,
      issuer: TOKEN_ISSUER
    });
  } catch (error) {
    throw createHttpError(401, 'Application token is invalid or expired.');
  }

  if (
    !claims ||
    typeof claims !== 'object' ||
    typeof claims.sub !== 'string' ||
    typeof claims.jti !== 'string' ||
    typeof claims.exp !== 'number'
  ) {
    throw createHttpError(401, 'Application token is invalid or expired.');
  }

  return claims;
}

module.exports = { generateToken, verifyToken, assertJwtConfiguration };
