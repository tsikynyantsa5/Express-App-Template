const express = require('express');
const router = express.Router();
const { 
  createProgramme, 
  getAllProgrammes, 
  getProgramme, 
  updateProgramme, 
  deleteProgramme 
} = require('../controllers/programmeController');
const { authenticate } = require('../middlewares/auth');
const { programmeValidation, validate } = require('../middlewares/validator');

router.post('/', authenticate, programmeValidation, validate, createProgramme);
router.get('/', authenticate, getAllProgrammes);
router.get('/:id', authenticate, getProgramme);
router.put('/:id', authenticate, updateProgramme);
router.delete('/:id', authenticate, deleteProgramme);

module.exports = { path: ['/api/programmes'], router };
