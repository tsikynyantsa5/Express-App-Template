const express = require('express');
const router = express.Router();
const { 
  createUser, 
  getAllUsers, 
  getUser, 
  updateUser, 
  updatePassword,
  deleteUser 
} = require('../controllers/userController');
const { authenticate, requireRole, requireRootOrSelf } = require('../middlewares/auth');
const { userValidation, validate } = require('../middlewares/validator');

router.post('/', authenticate, requireRole('root'), userValidation, validate, createUser);
router.get('/', authenticate, requireRole('root'), getAllUsers);
router.get('/:id', authenticate, requireRootOrSelf, getUser);
router.put('/:id', authenticate, requireRole('root'), userValidation, validate, updateUser);
router.put('/:id/password', authenticate, requireRootOrSelf, updatePassword);
router.delete('/:id', authenticate, requireRole('root'), deleteUser);

module.exports = { path: ['/api/users'], router };
