const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');
const Dipendenti = require('./Dipendenti');

// Modello Turni - Turni assegnati ai dipendenti
const Turni = sequelize.define('Turni', {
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
    data_inizio: {
        type: DataTypes.DATE,
        allowNull: false,
        comment: 'Data e ora inizio turno'
    },
    data_fine: {
        type: DataTypes.DATE,
        allowNull: false,
        comment: 'Data e ora fine turno'
    },
    tipo_turno: {
        type: DataTypes.ENUM('Mattina', 'Pomeriggio', 'Notte'),
        allowNull: false,
        comment: 'Tipo di turno'
    },
    note: {
        type: DataTypes.TEXT,
        allowNull: true,
        comment: 'Note aggiuntive'
    }
}, {
    tableName: 'turni',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at'
});

// Relazione con Dipendenti
Turni.belongsTo(Dipendenti, { foreignKey: 'dipendente_id', targetKey: 'discord_id' });
Dipendenti.hasMany(Turni, { foreignKey: 'dipendente_id', sourceKey: 'discord_id' });

module.exports = Turni;
