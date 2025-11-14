const express = require('express');
const router = express.Router();
const { 
  createCategory, 
  getAllCategories, 
  getCategory, 
  updateCategory, 
  deleteCategory 
} = require('../controllers/categoryController');
const { authenticate, requireRole } = require('../middlewares/auth');
const { categoryValidation, validate } = require('../middlewares/validator');

router.post('/', authenticate, requireRole('root'), categoryValidation, validate, createCategory);
router.get('/', authenticate, getAllCategories);
router.get('/:id', authenticate, getCategory);
router.put('/:id', authenticate, requireRole('root'), categoryValidation, validate, updateCategory);
router.delete('/:id', authenticate, requireRole('root'), deleteCategory);

module.exports = { path: ['/api/categories'], router };
