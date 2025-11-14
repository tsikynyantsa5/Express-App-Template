const { Pool } = require('pg');
require('dotenv').config();

let pool = null;
let dbConnected = false;

if (process.env.DATABASE_URL) {
  pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false },
    max: 10,
    idleTimeoutMillis: 10000,
    connectionTimeoutMillis: 500,
  });

  pool.on('error', (err) => {
    console.error('Erreur PostgreSQL inattendue:', err.message);
  });
}

async function initializeDatabase() {
  if (!process.env.DATABASE_URL || !pool) {
    console.warn('⚠️  DATABASE_URL non définie - fonctionnement en mode sans base de données');
    console.warn('ℹ️  Créez une base de données PostgreSQL via les outils Replit pour activer toutes les fonctionnalités');
    dbConnected = false;
    return false;
  }

  try {
    const client = await pool.connect();
    console.log('✅ Connexion PostgreSQL établie avec succès');
    client.release();
    dbConnected = true;
    return true;
  } catch (error) {
    console.warn('⚠️  Impossible de se connecter à PostgreSQL:', error.message);
    console.warn('⚠️  Serveur démarré en mode sans base de données');
    dbConnected = false;
    return false;
  }
}

function isConnected() {
  return dbConnected && pool !== null;
}

function safeQuery(...args) {
  if (!isConnected()) {
    return Promise.reject(new Error('Base de données non disponible'));
  }
  return pool.query(...args);
}

module.exports = { pool, initializeDatabase, isConnected, safeQuery };
