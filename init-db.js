const { sequelize, testConnection } = require('./config/database');
const Dipendenti = require('./models/Dipendenti');
const Ore = require('./models/Ore');
const Turni = require('./models/Turni');
const Verbali = require('./models/Verbali');
const Chiamate = require('./models/Chiamate');

// Script di inizializzazione database
const initDatabase = async () => {
    try {
        console.log('🔄 Inizializzazione database in corso...\n');

        // Test connessione
        await testConnection();

        // Sincronizza tutti i modelli con il database
        // alter: true aggiorna le tabelle esistenti senza cancellarle
        // force: true cancellerebbe e ricreerebbe le tabelle (ATTENZIONE: perde i dati!)
        await sequelize.sync({ alter: true });

        console.log('\n✓ Database sincronizzato con successo!');
        console.log('✓ Tabelle create/aggiornate:');
        console.log('  - dipendenti');
        console.log('  - ore');
        console.log('  - turni');
        console.log('  - verbali');
        console.log('  - chiamate');
        console.log('\n✅ Inizializzazione completata!\n');

        process.exit(0);
    } catch (error) {
        console.error('\n✗ Errore durante l\'inizializzazione del database:', error.message);
        process.exit(1);
    }
};

// Esegui inizializzazione
initDatabase();
