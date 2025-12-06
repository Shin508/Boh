const express = require('express');
const router = express.Router();
const Chiamate = require('../models/Chiamate');

// Create Call (Public)
router.post('/calls', async (req, res) => {
    try {
        const { cittadino, posizione, motivo } = req.body;

        if (!cittadino || !posizione || !motivo) {
            return res.status(400).json({
                success: false,
                error: 'Tutti i campi sono obbligatori'
            });
        }

        const call = await Chiamate.create({
            cittadino,
            posizione,
            motivo,
            stato: 'In Attesa'
        });

        res.json({
            success: true,
            message: 'Chiamata inviata con successo! Una pattuglia arriverà presto.',
            call
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

module.exports = router;
