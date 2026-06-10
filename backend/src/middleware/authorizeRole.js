const ApiError = require('../utils/apiError');

const authorizeRole = (requiredRole) => {
  return (req, res, next) => {
    if (!req.user) {
      return next(new ApiError(401, 'UNAUTHORIZED', 'Not authenticated'));
    }
    if (req.user.role !== requiredRole) {
      return next(new ApiError(403, 'FORBIDDEN', `Requires ${requiredRole} role`));
    }
    next();
  };
};

module.exports = authorizeRole;
