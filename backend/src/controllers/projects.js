const { pool } = require('../config/db');
const ApiError = require('../utils/apiError');

const getProjects = async (req, res, next) => {
  try {
    const { rows } = await pool.query(
      `SELECT p.* 
       FROM projects p
       JOIN project_members pm ON p.id = pm.project_id
       WHERE pm.user_id = $1`,
      [req.user.id]
    );
    res.json({ success: true, data: rows });
  } catch (error) {
    next(error);
  }
};

const createProject = async (req, res, next) => {
  const client = await pool.connect();
  try {
    const { name, description } = req.body;
    await client.query('BEGIN');

    const projectResult = await client.query(
      'INSERT INTO projects (name, description, owner_id) VALUES ($1, $2, $3) RETURNING *',
      [name, description, req.user.id]
    );
    const project = projectResult.rows[0];

    await client.query(
      'INSERT INTO project_members (project_id, user_id, role) VALUES ($1, $2, $3)',
      [project.id, req.user.id, 'admin']
    );

    await client.query('COMMIT');
    res.status(201).json({ success: true, data: project });
  } catch (error) {
    await client.query('ROLLBACK');
    next(error);
  } finally {
    client.release();
  }
};

const getProjectById = async (req, res, next) => {
  try {
    const { id } = req.params;
    
    const projectResult = await pool.query('SELECT * FROM projects WHERE id = $1', [id]);
    if (projectResult.rows.length === 0) {
      return next(new ApiError(404, 'NOT_FOUND', 'Project not found'));
    }

    const membersResult = await pool.query(
      `SELECT u.id, u.name, u.email, pm.role 
       FROM project_members pm 
       JOIN users u ON pm.user_id = u.id 
       WHERE pm.project_id = $1`,
      [id]
    );

    res.json({
      success: true,
      data: {
        ...projectResult.rows[0],
        members: membersResult.rows
      }
    });
  } catch (error) {
    next(error);
  }
};

const updateProject = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, description } = req.body;
    if (req.projectRole !== 'admin') {
      return next(new ApiError(403, 'FORBIDDEN', 'Requires admin role in project'));
    }

    const { rows } = await pool.query(
      'UPDATE projects SET name = $1, description = $2 WHERE id = $3 RETURNING *',
      [name, description, id]
    );

    res.json({ success: true, data: rows[0] });
  } catch (error) {
    next(error);
  }
};

const deleteProject = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (req.projectRole !== 'admin') {
      return next(new ApiError(403, 'FORBIDDEN', 'Requires admin role in project'));
    }

    await pool.query('DELETE FROM projects WHERE id = $1', [id]);
    res.json({ success: true, data: null });
  } catch (error) {
    next(error);
  }
};

const addMember = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { email, role } = req.body;
    if (req.projectRole !== 'admin') {
      return next(new ApiError(403, 'FORBIDDEN', 'Requires admin role in project'));
    }

    const userResult = await pool.query('SELECT id FROM users WHERE email = $1', [email]);
    if (userResult.rows.length === 0) {
      return next(new ApiError(404, 'NOT_FOUND', 'User not found'));
    }
    const targetUserId = userResult.rows[0].id;

    try {
      await pool.query(
        'INSERT INTO project_members (project_id, user_id, role) VALUES ($1, $2, $3)',
        [id, targetUserId, role || 'member']
      );
    } catch (err) {
      if (err.code === '23505') { // unique violation
        return next(new ApiError(400, 'BAD_REQUEST', 'User is already a member'));
      }
      throw err;
    }

    res.json({ success: true, data: { message: 'Member added successfully' } });
  } catch (error) {
    next(error);
  }
};

const removeMember = async (req, res, next) => {
  try {
    const { id, userId } = req.params;
    if (req.projectRole !== 'admin') {
      return next(new ApiError(403, 'FORBIDDEN', 'Requires admin role in project'));
    }

    await pool.query('DELETE FROM project_members WHERE project_id = $1 AND user_id = $2', [id, userId]);
    res.json({ success: true, data: { message: 'Member removed successfully' } });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getProjects,
  createProject,
  getProjectById,
  updateProject,
  deleteProject,
  addMember,
  removeMember
};
