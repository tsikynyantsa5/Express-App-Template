const express = require('express');
const router = express.Router();
const { authenticate } = require('../middlewares/auth');
const { playAnnonce, getStats } = require('../services/diffusionService');

router.post('/annonces/:id/play', authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    const { programmeId, slot } = req.body;

    if (!programmeId || !slot) {
      return res.status(400).json({ 
        error: 'programmeId et slot sont requis' 
      });
    }

    if (!['dif1', 'dif2', 'dif3'].includes(slot)) {
      return res.status(400).json({ 
        error: 'Le slot doit être dif1, dif2 ou dif3' 
      });
    }

    const result = await playAnnonce(id, programmeId, slot);

    res.json({
      message: 'Diffusion réussie',
      ...result
    });
  } catch (error) {
    console.error('Erreur diffusion:', error);
    res.status(400).json({ error: error.message });
  }
});

router.get('/stats', authenticate, async (req, res) => {
  try {
    const stats = await getStats();
    res.json({ stats });
  } catch (error) {
    console.error('Erreur récupération stats:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

module.exports = { path: ['/api'], router };
