const express = require('express');
const router = express.Router();
const { 
  createAnnonce, 
  getAllAnnonces, 
  getAnnonce, 
  updateAnnonce, 
  archiveAnnonce,
  deleteAnnonce 
} = require('../controllers/annonceController');
const { authenticate } = require('../middlewares/auth');
const { annonceValidation, validate } = require('../middlewares/validator');
const upload = require('../middlewares/upload');

router.post('/', authenticate, upload.single('audio'), annonceValidation, validate, createAnnonce);
router.get('/', authenticate, getAllAnnonces);
router.get('/:id', authenticate, getAnnonce);
router.put('/:id', authenticate, upload.single('audio'), annonceValidation, validate, updateAnnonce);
router.put('/:id/archive', authenticate, archiveAnnonce);
router.delete('/:id', authenticate, deleteAnnonce);

module.exports = { path: ['/api/annonces'], router };
