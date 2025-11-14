const express = require('express');
const router = express.Router();
const { authenticate, requireRole } = require('../middlewares/auth');
const { runCleanup } = require('../services/cleanupService');

router.post('/cleanup', authenticate, requireRole('root'), async (req, res) => {
  try {
    const result = await runCleanup();
    res.json({
      message: 'Nettoyage exécuté avec succès',
      ...result
    });
  } catch (error) {
    console.error('Erreur nettoyage:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

module.exports = { path: ['/api'], router };
