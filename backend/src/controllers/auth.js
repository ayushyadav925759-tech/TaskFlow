const { pool } = require('../config/db');
const { hashPassword, comparePassword } = require('../utils/bcrypt');
const { generateAccessToken, generateRefreshToken, verifyRefreshToken } = require('../utils/jwt');
const ApiError = require('../utils/apiError');
const env = require('../config/env');

const register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    const userExists = await pool.query('SELECT id FROM users WHERE email = $1', [email]);
    if (userExists.rows.length > 0) {
      return next(new ApiError(400, 'USER_EXISTS', 'User with this email already exists'));
    }

    const hashed = await hashPassword(password);
    const result = await pool.query(
      'INSERT INTO users (name, email, password_hash) VALUES ($1, $2, $3) RETURNING id, name, email, role',
      [name, email, hashed]
    );

    const user = result.rows[0];
    const accessToken = generateAccessToken(user.id, user.role);

    res.status(201).json({
      success: true,
      data: {
        user,
        accessToken
      }
    });
  } catch (error) {
    next(error);
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const result = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
    const user = result.rows[0];

    if (!user || !(await comparePassword(password, user.password_hash))) {
      return next(new ApiError(401, 'INVALID_CREDENTIALS', 'Invalid email or password'));
    }

    const accessToken = generateAccessToken(user.id, user.role);
    const refreshToken = generateRefreshToken(user.id);

    const isProd = process.env.NODE_ENV === 'production';

    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: isProd,
      sameSite: isProd ? 'none' : 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
    });

    res.json({
      success: true,
      data: {
        user: { id: user.id, name: user.name, email: user.email, role: user.role },
        accessToken
      }
    });
  } catch (error) {
    next(error);
  }
};

const refresh = async (req, res, next) => {
  try {
    const cookies = req.headers.cookie;
    if (!cookies) return next(new ApiError(401, 'UNAUTHORIZED', 'No cookies found'));

    // Extract refreshToken from cookie string
    const match = cookies.match(new RegExp('(^| )refreshToken=([^;]+)'));
    const refreshToken = match ? match[2] : null;

    if (!refreshToken) {
      return next(new ApiError(401, 'UNAUTHORIZED', 'Refresh token required'));
    }

    const decoded = verifyRefreshToken(refreshToken);
    
    // Check if user still exists
    const result = await pool.query('SELECT role FROM users WHERE id = $1', [decoded.id]);
    if (result.rows.length === 0) {
      return next(new ApiError(401, 'UNAUTHORIZED', 'User no longer exists'));
    }

    const accessToken = generateAccessToken(decoded.id, result.rows[0].role);

    res.json({
      success: true,
      data: { accessToken }
    });
  } catch (error) {
    next(new ApiError(403, 'FORBIDDEN', 'Invalid refresh token'));
  }
};

const logout = async (req, res, next) => {
  try {
    res.clearCookie('refreshToken');
    res.json({ success: true, data: { message: 'Logged out successfully' } });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  register,
  login,
  refresh,
  logout
};
