const RevokedToken = require('../models/RevokedToken');
const User = require('../models/User');
const createHttpError = require('../utils/httpError');
const { verifyToken } = require('../utils/generateToken');

async function authMiddleware(req, res, next) {
  const authorization = req.get('authorization') || '';
  const match = authorization.match(/^Bearer\s+(\S+)$/i);

  if (!match) {
    return next(createHttpError(401, 'A bearer application token is required.'));
  }

  const claims = verifyToken(match[1]);
  const revokedToken = await RevokedToken.exists({ jti: claims.jti });

  if (revokedToken) {
    return next(createHttpError(401, 'Application token has been revoked.'));
  }

  const user = await User.findById(claims.sub).select('name email profilePicture role');

  if (!user) {
    return next(createHttpError(401, 'Application token is no longer associated with an active user.'));
  }

  req.user = user;
  req.auth = claims;
  return next();
}

module.exports = authMiddleware;
