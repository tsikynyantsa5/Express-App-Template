const cron = require('node-cron');
const Programme = require('../models/Programme');
const Annonce = require('../models/Annonce');
const logger = require('./logger');
const fs = require('fs').promises;
const path = require('path');

const DAYS_BEFORE_CLEANUP = 15;

const cleanupOldProgrammes = async () => {
  const { isConnected } = require('../config/database');
  
  if (!isConnected()) {
    logger.warn('Nettoyage programmes ignoré: base de données non disponible');
    return 0;
  }

  try {
    logger.info('Début du nettoyage des anciens programmes...');
    
    const deletedCount = await Programme.deleteOldProgrammes(DAYS_BEFORE_CLEANUP);
    
    logger.info(`${deletedCount} programme(s) de plus de ${DAYS_BEFORE_CLEANUP} jours supprimé(s)`);
    
    return deletedCount;
  } catch (error) {
    logger.error('Erreur lors du nettoyage des programmes:', error);
    return 0;
  }
};

const cleanupOldAudioFiles = async () => {
  const { isConnected, safeQuery } = require('../config/database');
  
  if (!isConnected()) {
    logger.warn('Nettoyage fichiers audio ignoré: base de données non disponible');
    return 0;
  }

  try {
    logger.info('Début du nettoyage des anciens fichiers audio...');
    
    const uploadDir = process.env.UPLOAD_DIR || './uploads/audio';
    
    const oldAnnonces = await safeQuery(`
      SELECT id, audio_file 
      FROM annonces 
      WHERE created_at < CURRENT_TIMESTAMP - INTERVAL '$1 days'
        AND isArchived = TRUE 
        AND audio_file IS NOT NULL
    `, [DAYS_BEFORE_CLEANUP]);

    let deletedFiles = 0;

    for (const annonce of oldAnnonces.rows) {
      try {
        const filePath = path.join(uploadDir, annonce.audio_file);
        await fs.access(filePath);
        await fs.unlink(filePath);
        
        await safeQuery('UPDATE annonces SET audio_file = NULL WHERE id = $1', [annonce.id]);
        
        deletedFiles++;
        logger.info(`Fichier audio supprimé: ${annonce.audio_file} (Annonce ID: ${annonce.id})`);
      } catch (error) {
        logger.warn(`Impossible de supprimer le fichier ${annonce.audio_file}:`, error.message);
      }
    }

    logger.info(`${deletedFiles} fichier(s) audio supprimé(s)`);
    return deletedFiles;
  } catch (error) {
    logger.error('Erreur lors du nettoyage des fichiers audio:', error);
    return 0;
  }
};

const runCleanup = async () => {
  try {
    logger.info('=== DÉBUT DU NETTOYAGE AUTOMATIQUE ===');
    
    const programmesDeleted = await cleanupOldProgrammes();
    const filesDeleted = await cleanupOldAudioFiles();
    
    logger.info(`=== FIN DU NETTOYAGE AUTOMATIQUE - ${programmesDeleted} programmes, ${filesDeleted} fichiers ===`);
    
    return { programmesDeleted, filesDeleted };
  } catch (error) {
    logger.error('Erreur lors du nettoyage automatique:', error);
    throw error;
  }
};

const startCleanupSchedule = () => {
  const { isConnected } = require('../config/database');
  
  cron.schedule('0 2 * * *', async () => {
    if (!isConnected()) {
      logger.warn('Nettoyage planifié ignoré: base de données non disponible');
      return;
    }
    logger.info('Exécution du nettoyage automatique planifié (2h00)');
    await runCleanup();
  });

  logger.info('Planification du nettoyage automatique activée (tous les jours à 2h00)');
};

module.exports = {
  runCleanup,
  startCleanupSchedule,
  cleanupOldProgrammes,
  cleanupOldAudioFiles
};
