const { pool } = require('../config/db');
const ApiError = require('../utils/apiError');

const authorizeProjectMember = async (req, res, next) => {
  try {
    const projectId = req.params.id || req.params.projectId;
    const userId = req.user.id;

    if (!projectId) {
      return next(new ApiError(400, 'BAD_REQUEST', 'Project ID is required'));
    }

    const { rows } = await pool.query(
      'SELECT role FROM project_members WHERE project_id = $1 AND user_id = $2',
      [projectId, userId]
    );

    if (rows.length === 0) {
      return next(new ApiError(403, 'FORBIDDEN', 'Not a member of this project'));
    }

    req.projectRole = rows[0].role;
    next();
  } catch (err) {
    next(err);
  }
};

module.exports = authorizeProjectMember;
