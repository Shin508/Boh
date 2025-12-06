const { Sequelize } = require('sequelize');
require('dotenv').config();

// Configurazione connessione MySQL
const sequelize = new Sequelize(
  process.env.DB_NAME || 'polizia_roma',
  process.env.DB_USER || 'root',
  process.env.DB_PASSWORD || '',
  {
    host: process.env.DB_HOST || 'localhost',
    dialect: 'mysql',
    logging: false, // Disabilita log SQL in console (cambia a console.log per debug)
    pool: {
      max: 5,
      min: 0,
      acquire: 30000,
      idle: 10000
    }
  }
);

// Test connessione
const testConnection = async () => {
  try {
    await sequelize.authenticate();
    console.log('✓ Connessione al database MySQL stabilita con successo.');
  } catch (error) {
    console.error('✗ Impossibile connettersi al database:', error.message);
    process.exit(1);
  }
};

module.exports = { sequelize, testConnection };
