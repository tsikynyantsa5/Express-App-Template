const express = require('express');
const router = express.Router();
const { login, me } = require('../controllers/authController');
const { authenticate } = require('../middlewares/auth');

router.post('/login', login);
router.get('/me', authenticate, me);

module.exports = { path: ['/api/auth'], router };
