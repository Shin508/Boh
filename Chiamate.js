const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

// Modello Chiamate - Gestione chiamate cittadini
const Chiamate = sequelize.define('Chiamate', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    cittadino: {
        type: DataTypes.STRING(100),
        allowNull: false,
        comment: 'Nome del cittadino che richiede intervento'
    },
    posizione: {
        type: DataTypes.STRING(255),
        allowNull: false,
        comment: 'Luogo dell\'intervento'
    },
    motivo: {
        type: DataTypes.TEXT,
        allowNull: false,
        comment: 'Descrizione della chiamata'
    },
    stato: {
        type: DataTypes.ENUM('In Attesa', 'Presa in Carico', 'Completata'),
        defaultValue: 'In Attesa',
        comment: 'Stato della chiamata'
    },
    agente_assegnato: {
        type: DataTypes.STRING(100),
        allowNull: true,
        comment: 'Nome agente che ha preso in carico (opzionale)'
    }
}, {
    tableName: 'chiamate',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at'
});

module.exports = Chiamate;
