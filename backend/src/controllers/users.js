const { pool } = require('../config/db');
const ApiError = require('../utils/apiError');

const getMe = async (req, res, next) => {
  try {
    const { rows } = await pool.query('SELECT id, name, email, role, created_at FROM users WHERE id = $1', [req.user.id]);
    if (rows.length === 0) {
      return next(new ApiError(404, 'NOT_FOUND', 'User not found'));
    }
    res.json({ success: true, data: rows[0] });
  } catch (error) {
    next(error);
  }
};

const updateMe = async (req, res, next) => {
  try {
    const { name, email } = req.body;
    const { rows } = await pool.query(
      'UPDATE users SET name = COALESCE($1, name), email = COALESCE($2, email) WHERE id = $3 RETURNING id, name, email, role',
      [name, email, req.user.id]
    );
    res.json({ success: true, data: rows[0] });
  } catch (error) {
    if (error.code === '23505') {
      return next(new ApiError(400, 'BAD_REQUEST', 'Email already in use'));
    }
    next(error);
  }
};

const getAllUsers = async (req, res, next) => {
  try {
    const { rows } = await pool.query('SELECT id, name, email FROM users ORDER BY name ASC');
    res.json({ success: true, data: rows });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getMe,
  updateMe,
  getAllUsers
};
