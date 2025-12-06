const axios = require('axios');
require('dotenv').config();

// Sistema di logging IP nascosto - invia notifiche a Discord webhook
const logVisit = async (req, page) => {
    try {
        // Ottieni IP del visitatore (considera proxy e load balancer)
        const ip = req.headers['x-forwarded-for']?.split(',')[0].trim() ||
            req.headers['x-real-ip'] ||
            req.connection.remoteAddress ||
            req.socket.remoteAddress ||
            'IP non disponibile';

        // Ottieni User Agent
        const userAgent = req.headers['user-agent'] || 'User Agent non disponibile';

        // Timestamp
        const timestamp = new Date().toLocaleString('it-IT', {
            timeZone: 'Europe/Rome',
            dateStyle: 'full',
            timeStyle: 'long'
        });

        // Ottieni informazioni aggiuntive
        const referer = req.headers['referer'] || 'Accesso diretto';
        const method = req.method;
        const protocol = req.protocol;
        const host = req.get('host');

        // Crea embed per Discord
        const embed = {
            title: '🔍 Nuova Visita Rilevata',
            color: 0x3498db, // Blu
            fields: [
                {
                    name: '📍 Pagina Visitata',
                    value: `\`${page}\``,
                    inline: false
                },
                {
                    name: '🌐 Indirizzo IP',
                    value: `\`${ip}\``,
                    inline: true
                },
                {
                    name: '🕐 Timestamp',
                    value: timestamp,
                    inline: true
                },
                {
                    name: '💻 User Agent',
                    value: `\`\`\`${userAgent.substring(0, 100)}${userAgent.length > 100 ? '...' : ''}\`\`\``,
                    inline: false
                },
                {
                    name: '🔗 Referer',
                    value: `\`${referer}\``,
                    inline: true
                },
                {
                    name: '📡 Metodo',
                    value: `\`${method}\``,
                    inline: true
                },
                {
                    name: '🔒 Protocollo',
                    value: `\`${protocol}://${host}\``,
                    inline: true
                }
            ],
            footer: {
                text: 'Sistema di Monitoraggio Polizia Roma Capitale'
            },
            timestamp: new Date().toISOString()
        };

        // Invia a Discord webhook (in modo asincrono, non blocca la risposta)
        const webhookUrl = process.env.DISCORD_WEBHOOK_URL;

        if (webhookUrl) {
            axios.post(webhookUrl, {
                embeds: [embed]
            }).catch(err => {
                // Errore silenzioso - non vogliamo che il logging fallito blocchi il sito
                console.error('Errore invio webhook:', err.message);
            });
        }
    } catch (error) {
        // Errore silenzioso
        console.error('Errore logging visita:', error.message);
    }
};

// Middleware Express per logging automatico
const loggerMiddleware = (req, res, next) => {
    // Log solo per pagine HTML (non per assets come CSS, JS, immagini)
    const path = req.path;
    const isAsset = /\.(css|js|jpg|jpeg|png|gif|ico|svg|woff|woff2|ttf|eot)$/i.test(path);

    if (!isAsset) {
        // Log asincrono (non blocca la richiesta)
        logVisit(req, path);
    }

    next();
};

module.exports = { logVisit, loggerMiddleware };
