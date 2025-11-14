const Annonce = require('../models/Annonce');
const fs = require('fs').promises;
const path = require('path');

const createAnnonce = async (req, res) => {
  try {
    const { title, category_id, nbrPrev } = req.body;
    const audio_file = req.file ? req.file.filename : null;

    const annonceId = await Annonce.create(title, category_id, audio_file, nbrPrev || 0);
    const annonce = await Annonce.findById(annonceId);

    res.status(201).json({
      message: 'Annonce créée avec succès',
      annonce
    });
  } catch (error) {
    console.error('Erreur création annonce:', error);
    
    if (req.file) {
      await fs.unlink(req.file.path).catch(console.error);
    }
    
    res.status(500).json({ error: 'Erreur serveur' });
  }
};

const getAllAnnonces = async (req, res) => {
  try {
    const includeArchived = req.query.archived === 'true';
    const annonces = await Annonce.getAll(includeArchived);
    res.json({ annonces });
  } catch (error) {
    console.error('Erreur récupération annonces:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
};

const getAnnonce = async (req, res) => {
  try {
    const annonce = await Annonce.findById(req.params.id);
    
    if (!annonce) {
      return res.status(404).json({ error: 'Annonce non trouvée' });
    }

    res.json({ annonce });
  } catch (error) {
    console.error('Erreur récupération annonce:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
};

const updateAnnonce = async (req, res) => {
  try {
    const { title, category_id, nbrPrev } = req.body;
    
    const annonce = await Annonce.findById(req.params.id);
    if (!annonce) {
      return res.status(404).json({ error: 'Annonce non trouvée' });
    }

    if (req.file) {
      if (annonce.audio_file) {
        const oldPath = path.join(process.env.UPLOAD_DIR || './uploads/audio', annonce.audio_file);
        await fs.unlink(oldPath).catch(console.error);
      }
      await Annonce.updateAudioFile(req.params.id, req.file.filename);
    }

    await Annonce.update(req.params.id, title, category_id, nbrPrev);
    const updatedAnnonce = await Annonce.findById(req.params.id);

    res.json({
      message: 'Annonce mise à jour avec succès',
      annonce: updatedAnnonce
    });
  } catch (error) {
    console.error('Erreur mise à jour annonce:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
};

const archiveAnnonce = async (req, res) => {
  try {
    const success = await Annonce.archive(req.params.id);
    
    if (!success) {
      return res.status(404).json({ error: 'Annonce non trouvée' });
    }

    res.json({ message: 'Annonce archivée avec succès' });
  } catch (error) {
    console.error('Erreur archivage annonce:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
};

const deleteAnnonce = async (req, res) => {
  try {
    const annonce = await Annonce.findById(req.params.id);
    
    if (!annonce) {
      return res.status(404).json({ error: 'Annonce non trouvée' });
    }

    if (annonce.audio_file) {
      const filePath = path.join(process.env.UPLOAD_DIR || './uploads/audio', annonce.audio_file);
      await fs.unlink(filePath).catch(console.error);
    }

    await Annonce.delete(req.params.id);
    res.json({ message: 'Annonce supprimée avec succès' });
  } catch (error) {
    console.error('Erreur suppression annonce:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
};

module.exports = {
  createAnnonce,
  getAllAnnonces,
  getAnnonce,
  updateAnnonce,
  archiveAnnonce,
  deleteAnnonce
};
