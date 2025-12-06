const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');
const Dipendenti = require('./Dipendenti');

// Modello Ore - Ore lavorate dai dipendenti
const Ore = sequelize.define('Ore', {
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
    data: {
        type: DataTypes.DATEONLY,
        allowNull: false,
        comment: 'Data delle ore lavorate'
    },
    ore_lavorate: {
        type: DataTypes.DECIMAL(5, 2),
        allowNull: false,
        comment: 'Numero di ore lavorate'
    },
    note: {
        type: DataTypes.TEXT,
        allowNull: true,
        comment: 'Note aggiuntive'
    }
}, {
    tableName: 'ore',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at'
});

// Relazione con Dipendenti
Ore.belongsTo(Dipendenti, { foreignKey: 'dipendente_id', targetKey: 'discord_id' });
Dipendenti.hasMany(Ore, { foreignKey: 'dipendente_id', sourceKey: 'discord_id' });

module.exports = Ore;
