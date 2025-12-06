const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');
const Dipendenti = require('./Dipendenti');

// Modello Verbali - Verbali creati dai dipendenti
const Verbali = sequelize.define('Verbali', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    dipendente_id: {
        type: DataTypes.STRING(100),
        allowNull: false,
        references: {
            model: 'dipendenti',
            key: 'discord_id'
        },
        comment: 'FK -> Discord ID del dipendente'
    },
    titolo: {
        type: DataTypes.STRING(255),
        allowNull: false,
        comment: 'Titolo del verbale'
    },
    contenuto: {
        type: DataTypes.TEXT('long'),
        allowNull: false,
        comment: 'Contenuto completo del verbale'
    },
    data_evento: {
        type: DataTypes.DATEONLY,
        allowNull: false,
        comment: 'Data dell\'evento documentato'
    }
}, {
    tableName: 'verbali',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at'
});

// Relazione con Dipendenti
Verbali.belongsTo(Dipendenti, { foreignKey: 'dipendente_id', targetKey: 'discord_id' });
Dipendenti.hasMany(Verbali, { foreignKey: 'dipendente_id', sourceKey: 'discord_id' });

module.exports = Verbali;
