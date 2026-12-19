const createHttpError = require('../utils/httpError');

function adminMiddleware(req, res, next) {
  if (!req.user || req.user.role !== 'admin') {
    return next(createHttpError(403, 'Administrator access is required.'));
  }

  return next();
}

module.exports = adminMiddleware;
