const { verifyAccessToken } = require('../utils/jwt');
const ApiError = require('../utils/apiError');

const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return next(new ApiError(401, 'UNAUTHORIZED', 'Access token is required'));
  }

  try {
    const user = verifyAccessToken(token);
    req.user = user;
    next();
  } catch (err) {
    return next(new ApiError(403, 'FORBIDDEN', 'Invalid or expired access token'));
  }
};

module.exports = authenticateToken;
