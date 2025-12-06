const express = require('express');
const router = express.Router();
const { isAuthenticated, hasEmployeeRole, checkRegistration } = require('../middleware/auth');
const Dipendenti = require('../models/Dipendenti');
const Ore = require('../models/Ore');
const Turni = require('../models/Turni');
const Verbali = require('../models/Verbali');
const Chiamate = require('../models/Chiamate');

// === AUTH CHECK ENDPOINT (deve essere PRIMA dei middleware di autenticazione) ===

// Check autenticazione (API endpoint)
router.get('/auth/check', (req, res) => {
    console.log('🔍 API Auth check - isAuthenticated:', req.isAuthenticated());
    console.log('🔍 API Auth check - session:', req.sessionID);
    console.log('🔍 API Auth check - user:', req.user);

    if (req.isAuthenticated()) {
        res.json({
            authenticated: true,
            user: {
                discordId: req.user.discordId,
                username: req.user.username,
                avatar: req.user.avatar,
                hasEmployeeRole: req.user.hasEmployeeRole
            }
        });
    } else {
        res.status(401).json({ authenticated: false });
    }
});

// Tutte le altre route richiedono autenticazione
router.use(isAuthenticated);
router.use(hasEmployeeRole);

// === USER PROFILE ENDPOINTS ===

// Get profilo utente corrente
router.get('/user/profile', checkRegistration, async (req, res) => {
    try {
        res.json({
            success: true,
            dipendente: {
                discord_id: req.dipendente.discord_id,
                discord_username: req.dipendente.discord_username,
                discord_avatar: req.dipendente.discord_avatar,
                nome: req.dipendente.nome,
                cognome: req.dipendente.cognome,
                data_nascita: req.dipendente.data_nascita
            }
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Check se utente è registrato
router.get('/user/check-registration', async (req, res) => {
    try {
        const dipendente = await Dipendenti.findOne({
            where: { discord_id: req.user.discordId }
        });

        res.json({
            success: true,
            registered: !!dipendente,
            dipendente: dipendente || null
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Registrazione primo accesso
router.post('/user/register', async (req, res) => {
    try {
        const { nome, cognome, data_nascita } = req.body;

        // Validazione
        if (!nome || !cognome || !data_nascita) {
            return res.status(400).json({
                success: false,
                error: 'Tutti i campi sono obbligatori'
            });
        }

        // Verifica se già registrato
        const existing = await Dipendenti.findOne({
            where: { discord_id: req.user.discordId }
        });

        if (existing) {
            return res.status(400).json({
                success: false,
                error: 'Utente già registrato'
            });
        }

        // Crea nuovo dipendente
        const dipendente = await Dipendenti.create({
            discord_id: req.user.discordId,
            discord_username: req.user.username,
            discord_avatar: req.user.avatar,
            nome,
            cognome,
            data_nascita
        });

        res.json({
            success: true,
            message: 'Registrazione completata con successo',
            dipendente
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// === ORE ENDPOINTS ===

// Get ore del dipendente
router.get('/ore', checkRegistration, async (req, res) => {
    try {
        const ore = await Ore.findAll({
            where: { dipendente_id: req.dipendente.discord_id },
            order: [['data', 'DESC']]
        });

        res.json({ success: true, ore });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Carica ore lavorate
router.post('/ore', checkRegistration, async (req, res) => {
    try {
        const { data, ore_lavorate, note } = req.body;

        if (!data || !ore_lavorate) {
            return res.status(400).json({
                success: false,
                error: 'Data e ore lavorate sono obbligatorie'
            });
        }

        const ore = await Ore.create({
            dipendente_id: req.dipendente.discord_id,
            data,
            ore_lavorate,
            note: note || null
        });

        res.json({
            success: true,
            message: 'Ore caricate con successo',
            ore
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// === TURNI ENDPOINTS ===

// Get turni del dipendente
router.get('/turni', checkRegistration, async (req, res) => {
    try {
        const turni = await Turni.findAll({
            where: { dipendente_id: req.dipendente.discord_id },
            order: [['data_inizio', 'DESC']]
        });

        res.json({ success: true, turni });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Carica turno
router.post('/turni', checkRegistration, async (req, res) => {
    try {
        const { data_inizio, data_fine, tipo_turno, note } = req.body;

        if (!data_inizio || !data_fine || !tipo_turno) {
            return res.status(400).json({
                success: false,
                error: 'Data inizio, data fine e tipo turno sono obbligatori'
            });
        }

        const turno = await Turni.create({
            dipendente_id: req.dipendente.discord_id,
            data_inizio,
            data_fine,
            tipo_turno,
            note: note || null
        });

        res.json({
            success: true,
            message: 'Turno caricato con successo',
            turno
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// === VERBALI ENDPOINTS ===

// Get verbali del dipendente
router.get('/verbali', checkRegistration, async (req, res) => {
    try {
        const verbali = await Verbali.findAll({
            where: { dipendente_id: req.dipendente.discord_id },
            order: [['data_evento', 'DESC']]
        });

        res.json({ success: true, verbali });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Carica verbale
router.post('/verbali', checkRegistration, async (req, res) => {
    try {
        const { titolo, contenuto, data_evento } = req.body;

        if (!titolo || !contenuto || !data_evento) {
            return res.status(400).json({
                success: false,
                error: 'Titolo, contenuto e data evento sono obbligatori'
            });
        }

        const verbale = await Verbali.create({
            dipendente_id: req.dipendente.discord_id,
            titolo,
            contenuto,
            data_evento
        });

        res.json({
            success: true,
            message: 'Verbale caricato con successo',
            verbale
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// === DUTY & COLLEAGUES ENDPOINTS ===

// Toggle On/Off Duty
router.post('/duty/toggle', checkRegistration, async (req, res) => {
    try {
        const { on_duty } = req.body;

        await Dipendenti.update(
            { is_on_duty: on_duty },
            { where: { discord_id: req.dipendente.discord_id } }
        );

        res.json({
            success: true,
            is_on_duty: on_duty,
            message: on_duty ? 'Sei in servizio 🟢' : 'Sei fuori servizio 🔴'
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Get Colleghi in Servizio
router.get('/colleagues/active', checkRegistration, async (req, res) => {
    try {
        const activeColleagues = await Dipendenti.findAll({
            where: { is_on_duty: true },
            attributes: ['nome', 'cognome', 'discord_avatar']
        });

        res.json({ success: true, colleagues: activeColleagues });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// === CHIAMATE ENDPOINTS ===

// Get Chiamate (Active & Recent)
router.get('/calls', checkRegistration, async (req, res) => {
    try {
        const calls = await Chiamate.findAll({
            order: [['created_at', 'DESC']],
            limit: 50
        });
        res.json({ success: true, calls });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Accept Call
router.put('/calls/:id/accept', checkRegistration, async (req, res) => {
    try {
        const { id } = req.params;
        const agente = `${req.dipendente.nome} ${req.dipendente.cognome}`;

        await Chiamate.update(
            { stato: 'Presa in Carico', agente_assegnato: agente },
            { where: { id } }
        );

        res.json({ success: true, message: 'Chiamata accettata' });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Close/Delete Call
router.delete('/calls/:id', checkRegistration, async (req, res) => {
    try {
        const { id } = req.params;
        await Chiamate.destroy({ where: { id } });
        res.json({ success: true, message: 'Chiamata chiusa e archiviata' });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

module.exports = router;
