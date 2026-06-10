const express = require('express');
const router = express.Router();
const { 
  getProjects, createProject, getProjectById, 
  updateProject, deleteProject, addMember, removeMember 
} = require('../controllers/projects');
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

const projectSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  description: z.string().optional(),
});

const memberSchema = z.object({
  email: z.string().email('Invalid email'),
  role: z.enum(['admin', 'member']).optional()
});

router.use(authenticateToken);

router.get('/', getProjects);
router.post('/', validate(projectSchema), createProject);

router.get('/:id', authorizeProjectMember, getProjectById);
router.put('/:id', authorizeProjectMember, validate(projectSchema), updateProject);
router.delete('/:id', authorizeProjectMember, deleteProject);

router.post('/:id/members', authorizeProjectMember, validate(memberSchema), addMember);
router.delete('/:id/members/:userId', authorizeProjectMember, removeMember);

module.exports = router;
