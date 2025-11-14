const { Pool } = require('pg');
const fs = require('fs').promises;
const path = require('path');
require('dotenv').config();

async function initializeDatabase() {
  if (!process.env.DATABASE_URL) {
    console.log('\n⚠️  DATABASE_URL non définie');
    console.log('ℹ️  Pour utiliser la base de données, créez une base PostgreSQL via les outils Replit:');
    console.log('   1. Cliquez sur l\'icône PostgreSQL dans le panneau Tools');
    console.log('   2. Créez une nouvelle base de données');
    console.log('   3. Relancez ce script');
    return;
  }

  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false }
  });

  try {
    console.log('📦 Connexion au serveur PostgreSQL...');

    const sqlFile = await fs.readFile(path.join(__dirname, '../config/database.sql'), 'utf-8');
    
    await pool.query(sqlFile);
    
    console.log('✅ Base de données initialisée avec succès');
    console.log('✅ Tables créées');
    console.log('✅ Utilisateur admin créé (username: admin, password: admin123)');
    console.log('✅ Catégories par défaut créées');
    
  } catch (error) {
    console.error('❌ Erreur lors de l\'initialisation de la base de données:', error.message);
    throw error;
  } finally {
    await pool.end();
  }
}

if (require.main === module) {
  initializeDatabase()
    .then(() => {
      console.log('\n🎉 Initialisation terminée avec succès !');
      process.exit(0);
    })
    .catch((error) => {
      console.error('\n💥 Échec de l\'initialisation:', error);
      process.exit(1);
    });
}

module.exports = initializeDatabase;
