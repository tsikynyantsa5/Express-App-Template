const Programme = require('../models/Programme');
const Annonce = require('../models/Annonce');
const logger = require('./logger');
const path = require('path');
const fs = require('fs').promises;

const activeDiffusions = new Map();

const playAnnonce = async (annonceId, programmeId, slot) => {
  const lockKey = `${programmeId}-${slot}`;

  if (activeDiffusions.has(lockKey)) {
    throw new Error('Cette diffusion est déjà en cours');
  }

  try {
    activeDiffusions.set(lockKey, true);

    const programme = await Programme.findById(programmeId);
    if (!programme) {
      throw new Error('Programme non trouvé');
    }

    if (programme.annonce_id !== parseInt(annonceId)) {
      throw new Error('L\'annonce ne correspond pas au programme');
    }

    if (!programme[slot]) {
      throw new Error(`Le créneau ${slot} n'est pas planifié`);
    }

    const slotDone = `${slot}_done`;
    if (programme[slotDone]) {
      throw new Error(`Le créneau ${slot} a déjà été diffusé`);
    }

    const annonce = await Annonce.findById(annonceId);
    if (!annonce) {
      throw new Error('Annonce non trouvée');
    }

    if (!annonce.audio_file) {
      throw new Error('Aucun fichier audio associé à cette annonce');
    }

    const audioPath = path.join(process.env.UPLOAD_DIR || './uploads/audio', annonce.audio_file);
    
    try {
      await fs.access(audioPath);
    } catch (error) {
      throw new Error('Fichier audio introuvable');
    }

    await Programme.markSlotAsDone(programmeId, slot);
    await Annonce.incrementNbrDone(annonceId);

    logger.info(`Diffusion réussie - Annonce: ${annonce.title} (ID: ${annonceId}), Programme: ${programmeId}, Créneau: ${slot}, Fichier: ${annonce.audio_file}`);

    const updatedAnnonce = await Annonce.findById(annonceId);
    
    if (updatedAnnonce.nbrDone >= updatedAnnonce.nbrPrev && updatedAnnonce.nbrPrev > 0) {
      await Annonce.archive(annonceId);
      logger.info(`Annonce ${annonceId} archivée automatiquement (${updatedAnnonce.nbrDone}/${updatedAnnonce.nbrPrev} diffusions)`);
    }

    return {
      success: true,
      audioFile: annonce.audio_file,
      audioPath: audioPath,
      annonce: updatedAnnonce,
      programme: await Programme.findById(programmeId)
    };

  } finally {
    activeDiffusions.delete(lockKey);
  }
};

const getStats = async () => {
  const { isConnected, safeQuery } = require('../config/database');

  if (!isConnected()) {
    return {
      totalDiffusions: 0,
      diffusionsByCategory: [],
      slotUsage: { dif1_count: 0, dif2_count: 0, dif3_count: 0 },
      activeAnnonces: 0,
      archivedAnnonces: 0,
      dbAvailable: false
    };
  }

  try {
    const totalDiffusions = await safeQuery(
      'SELECT SUM(nbrDone) as total FROM annonces'
    );

    const diffusionsByCategory = await safeQuery(`
      SELECT c.name, SUM(a.nbrDone) as total 
      FROM annonces a 
      JOIN categories c ON a.category_id = c.id 
      GROUP BY c.id, c.name 
      ORDER BY total DESC
    `);

    const slotUsage = await safeQuery(`
      SELECT 
        SUM(CASE WHEN dif1_done = TRUE THEN 1 ELSE 0 END) as dif1_count,
        SUM(CASE WHEN dif2_done = TRUE THEN 1 ELSE 0 END) as dif2_count,
        SUM(CASE WHEN dif3_done = TRUE THEN 1 ELSE 0 END) as dif3_count
      FROM programmes
    `);

    const activeAnnonces = await safeQuery(
      'SELECT COUNT(*) as count FROM annonces WHERE isArchived = FALSE'
    );

    const archivedAnnonces = await safeQuery(
      'SELECT COUNT(*) as count FROM annonces WHERE isArchived = TRUE'
    );

    return {
      totalDiffusions: totalDiffusions.rows[0].total || 0,
      diffusionsByCategory: diffusionsByCategory.rows,
      slotUsage: slotUsage.rows[0],
      activeAnnonces: activeAnnonces.rows[0].count,
      archivedAnnonces: archivedAnnonces.rows[0].count,
      dbAvailable: true
    };
  } catch (error) {
    logger.error('Erreur récupération stats:', error);
    return {
      totalDiffusions: 0,
      diffusionsByCategory: [],
      slotUsage: { dif1_count: 0, dif2_count: 0, dif3_count: 0 },
      activeAnnonces: 0,
      archivedAnnonces: 0,
      dbAvailable: false,
      error: error.message
    };
  }
};

module.exports = {
  playAnnonce,
  getStats
};
