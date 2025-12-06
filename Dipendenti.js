const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

// Modello Dipendenti - Profilo utente registrato
const Dipendenti = sequelize.define('Dipendenti', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    discord_id: {
        type: DataTypes.STRING(100),
        allowNull: false,
        unique: true,
        comment: 'Discord User ID'
    },
    discord_username: {
        type: DataTypes.STRING(255),
        allowNull: false,
        comment: 'Nome Discord (non modificabile)'
    },
    discord_avatar: {
        type: DataTypes.STRING(500),
        allowNull: true,
        comment: 'URL avatar Discord'
    },
    nome: {
        type: DataTypes.STRING(100),
        allowNull: false,
        comment: 'Nome reale'
    },
    cognome: {
        type: DataTypes.STRING(100),
        allowNull: false,
        comment: 'Cognome'
    },
    data_nascita: {
        type: DataTypes.DATEONLY,
        allowNull: false,
        comment: 'Data di nascita'
    },
    last_login: {
        type: DataTypes.DATE,
        allowNull: true,
        comment: 'Ultimo accesso'
    },
    is_on_duty: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
        comment: 'Stato servizio (true=in servizio)'
    }
}, {
    tableName: 'dipendenti',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at'
});

module.exports = Dipendenti;
