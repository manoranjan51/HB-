const RevokedToken = require('../models/RevokedToken');
const User = require('../models/User');
const createHttpError = require('../utils/httpError');
const isAllowedEmailDomain = require('../utils/domainValidator');
const { generateToken, assertJwtConfiguration } = require('../utils/generateToken');
const toUserResponse = require('../utils/userResponse');
const {
  validateGoogleIdTokenInput,
  verifyGoogleIdToken
} = require('../services/googleAuthService');

function accountConflictError() {
  return createHttpError(409, 'This email is already associated with another Google account.');
}

async function findOrCreateUser(identity) {
  const email = identity.email.trim().toLowerCase();
  let user = await User.findOne({ googleId: identity.googleId });

  if (user) {
    user.name = identity.name;
    user.email = email;
    user.profilePicture = identity.profilePicture;

    try {
      await user.save();
    } catch (error) {
      if (error.code === 11000) {
        throw accountConflictError();
      }
      throw error;
    }

    return user;
  }

  if (await User.exists({ email })) {
    throw accountConflictError();
  }

  try {
    return await User.create({
      name: identity.name,
      email,
      googleId: identity.googleId,
      profilePicture: identity.profilePicture
    });
  } catch (error) {
    if (error.code !== 11000) {
      throw error;
    }

    user = await User.findOne({ googleId: identity.googleId });
    if (user) {
      return user;
    }

    throw accountConflictError();
  }
}

async function googleLogin(req, res) {
  const idToken = req.body && req.body.idToken;
  validateGoogleIdTokenInput(idToken);
  assertJwtConfiguration();
  const identity = await verifyGoogleIdToken(idToken);

  if (!identity.emailVerified) {
    throw createHttpError(403, 'The Google account email must be verified.');
  }

  if (!isAllowedEmailDomain(identity.email)) {
    throw createHttpError(403, 'Only verified @hbplus.fit accounts can access this application.');
  }

  if (!identity.name) {
    throw createHttpError(403, 'The Google account did not provide a display name.');
  }

  const user = await findOrCreateUser(identity);
  const token = generateToken(user._id);

  return res.status(200).json({
    token,
    user: toUserResponse(user)
  });
}

function getCurrentUser(req, res) {
  return res.status(200).json({ user: toUserResponse(req.user) });
}

async function logout(req, res) {
  await RevokedToken.create({
    jti: req.auth.jti,
    userId: req.user._id,
    expiresAt: new Date(req.auth.exp * 1000)
  });

  return res.status(204).end();
}

module.exports = { googleLogin, getCurrentUser, logout };
