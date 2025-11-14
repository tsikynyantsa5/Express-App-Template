const fs = require("node:fs");
const path = require("node:path");
const express = require("express");
const cors = require("cors");
require('dotenv').config();

const { initializeDatabase } = require('./config/database');
const { startCleanupSchedule } = require('./services/cleanupService');
const logger = require('./services/logger');

process.on('unhandledRejection', (reason, promise) => {
  logger.error('Unhandled Rejection at:', promise, 'reason:', reason);
  console.error('⚠️  Unhandled Promise Rejection:', reason);
});

process.on('uncaughtException', (error) => {
  logger.error('Uncaught Exception:', error);
  console.error('⚠️  Uncaught Exception:', error);
});

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/uploads', express.static('uploads'));
app.use(express.static("public"));

app.set('view engine', 'ejs');

fs.readdirSync("routes")
  .filter(file => file.endsWith(".js"))
  .forEach(file => {
    const { path: routes, router } = require("./routes/" + file);
    routes.forEach(route => {
      app.use(route, router);
      console.log('Route "' + route + '" loaded');
    });
  });

app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

app.use((err, req, res, next) => {
  logger.error('Erreur non gérée:', err);
  res.status(500).json({ 
    error: 'Erreur serveur', 
    message: process.env.NODE_ENV === 'development' ? err.message : undefined 
  });
});

async function startServer() {
  app.listen(PORT, '0.0.0.0', async () => {
    console.log('===========================================');
    console.log('🎙️  FFR Radio Backend Server');
    console.log('===========================================');
    console.log(`✅ Serveur démarré sur le port ${PORT}`);
    console.log(`📡 API disponible sur http://0.0.0.0:${PORT}`);
    console.log(`🏥 Health check: http://0.0.0.0:${PORT}/health`);
    console.log('===========================================');
    logger.info(`Serveur FFR Radio démarré sur le port ${PORT}`);

    try {
      const dbConnected = await initializeDatabase();
      if (dbConnected) {
        logger.info('Connexion à la base de données établie');
        startCleanupSchedule();
        logger.info('Service de nettoyage automatique démarré');
      } else {
        console.log('ℹ️  Créez une base PostgreSQL pour activer toutes les fonctionnalités');
      }
    } catch (error) {
      logger.warn('Démarrage sans base de données:', error.message);
    }
  });
}

startServer();

module.exports = app;
