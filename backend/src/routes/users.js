const express = require('express');
const router = express.Router();
const { getMe, updateMe, getAllUsers } = require('../controllers/users');
const authenticateToken = require('../middleware/authenticateToken');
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

const updateSchema = z.object({
  name: z.string().min(1).optional(),
  email: z.string().email().optional()
});

router.use(authenticateToken);

router.get('/me', getMe);
router.put('/me', validate(updateSchema), updateMe);
router.get('/', getAllUsers);

module.exports = router;
