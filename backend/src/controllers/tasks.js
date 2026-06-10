const { pool } = require('../config/db');
const ApiError = require('../utils/apiError');

const getTasks = async (req, res, next) => {
  try {
    const projectId = req.params.projectId;
    const { rows } = await pool.query(
      `SELECT t.*, u.name as assignee_name, u.email as assignee_email
       FROM tasks t
       LEFT JOIN users u ON t.assigned_to = u.id
       WHERE t.project_id = $1
       ORDER BY t.created_at ASC`,
      [projectId]
    );
    res.json({ success: true, data: rows });
  } catch (error) {
    next(error);
  }
};

const createTask = async (req, res, next) => {
  try {
    const projectId = req.params.projectId;
    const { title, description, status, priority, assigned_to, due_date } = req.body;

    const { rows } = await pool.query(
      `INSERT INTO tasks 
       (title, description, status, priority, project_id, assigned_to, due_date, created_by)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
      [title, description, status || 'todo', priority || 'medium', projectId, assigned_to || null, due_date || null, req.user.id]
    );

    res.status(201).json({ success: true, data: rows[0] });
  } catch (error) {
    next(error);
  }
};

const getTaskById = async (req, res, next) => {
  try {
    const { projectId, taskId } = req.params;
    const { rows } = await pool.query(
      'SELECT * FROM tasks WHERE id = $1 AND project_id = $2',
      [taskId, projectId]
    );
    if (rows.length === 0) {
      return next(new ApiError(404, 'NOT_FOUND', 'Task not found'));
    }
    res.json({ success: true, data: rows[0] });
  } catch (error) {
    next(error);
  }
};

const updateTask = async (req, res, next) => {
  try {
    const { projectId, taskId } = req.params;
    const { title, description, status, priority, assigned_to, due_date } = req.body;

    const { rows } = await pool.query(
      `UPDATE tasks 
       SET title = COALESCE($1, title),
           description = COALESCE($2, description),
           status = COALESCE($3, status),
           priority = COALESCE($4, priority),
           assigned_to = COALESCE($5, assigned_to),
           due_date = COALESCE($6, due_date)
       WHERE id = $7 AND project_id = $8 RETURNING *`,
      [title, description, status, priority, assigned_to, due_date, taskId, projectId]
    );

    if (rows.length === 0) {
      return next(new ApiError(404, 'NOT_FOUND', 'Task not found'));
    }

    res.json({ success: true, data: rows[0] });
  } catch (error) {
    next(error);
  }
};

const deleteTask = async (req, res, next) => {
  try {
    const { projectId, taskId } = req.params;
    if (req.projectRole !== 'admin') {
      return next(new ApiError(403, 'FORBIDDEN', 'Requires admin role in project to delete task'));
    }

    const { rowCount } = await pool.query(
      'DELETE FROM tasks WHERE id = $1 AND project_id = $2',
      [taskId, projectId]
    );

    if (rowCount === 0) {
      return next(new ApiError(404, 'NOT_FOUND', 'Task not found'));
    }

    res.json({ success: true, data: null });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getTasks,
  createTask,
  getTaskById,
  updateTask,
  deleteTask
};
