const express = require('express');
const router = express.Router({ mergeParams: true });
const { 
  getTasks, createTask, getTaskById, updateTask, deleteTask 
} = require('../controllers/tasks');
const authenticateToken = require('../middleware/authenticateToken');
const authorizeProjectMember = require('../middleware/authorizeProjectMember');
const { z } = require('zod');
const ApiError = require('../utils/apiError');

const validate = (schema) => (req, res, next) => {
  try {
    schema.parse(req.body);
    next();
  } catch (e) {
    next(new ApiError(400, 'VALIDATION_ERROR', e.errors[0].message));
  }
};

const taskSchema = z.object({
  title: z.string().min(1, 'Title is required').optional(),
  description: z.string().optional().nullable(),
  status: z.enum(['todo', 'in_progress', 'done']).optional(),
  priority: z.enum(['low', 'medium', 'high']).optional(),
  assigned_to: z.string().uuid().optional().nullable(),
  due_date: z.string().optional().nullable()
});

router.use(authenticateToken);
router.use(authorizeProjectMember);

router.get('/', getTasks);
router.post('/', validate(taskSchema.required({ title: true })), createTask);
router.get('/:taskId', getTaskById);
router.put('/:taskId', validate(taskSchema), updateTask);
router.delete('/:taskId', deleteTask);

module.exports = router;
