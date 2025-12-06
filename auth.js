// Middleware di autenticazione e autorizzazione

// Verifica se l'utente è autenticato
const isAuthenticated = (req, res, next) => {
    if (req.isAuthenticated()) {
        return next();
    }
    // Redirect a pagina login se non autenticato
    res.redirect('/login');
};

// Verifica se l'utente ha il ruolo dipendente
const hasEmployeeRole = (req, res, next) => {
    if (req.isAuthenticated() && req.user && req.user.hasEmployeeRole) {
        return next();
    }

    // Se autenticato ma senza ruolo, mostra errore
    if (req.isAuthenticated()) {
        return res.status(403).send(`
      <!DOCTYPE html>
      <html lang="it">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Accesso Negato - Polizia Roma Capitale</title>
        <style>
          * { margin: 0; padding: 0; box-sizing: border-box; }
          body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            background: linear-gradient(135deg, #1e3c72 0%, #2a5298 100%);
            min-height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
            color: white;
          }
          .container {
            text-align: center;
            padding: 2rem;
            background: rgba(255,255,255,0.1);
            border-radius: 15px;
            backdrop-filter: blur(10px);
            max-width: 500px;
          }
          h1 { font-size: 3rem; margin-bottom: 1rem; }
          p { font-size: 1.2rem; margin-bottom: 2rem; line-height: 1.6; }
          a {
            display: inline-block;
            padding: 12px 30px;
            background: white;
            color: #1e3c72;
            text-decoration: none;
            border-radius: 25px;
            font-weight: bold;
            transition: transform 0.3s;
          }
          a:hover { transform: scale(1.05); }
        </style>
      </head>
      <body>
        <div class="container">
          <h1>🚫 Accesso Negato</h1>
          <p>Non hai i permessi necessari per accedere all'area dipendenti. Contatta un amministratore se ritieni che questo sia un errore.</p>
          <a href="/">Torna alla Home</a>
        </div>
      </body>
      </html>
    `);
    }

    // Se non autenticato, redirect a login
    res.redirect('/login');
};

// Verifica se l'utente è già registrato nel database
const checkRegistration = async (req, res, next) => {
    if (!req.isAuthenticated()) {
        return res.redirect('/login');
    }

    try {
        const Dipendenti = require('../models/Dipendenti');
        const dipendente = await Dipendenti.findOne({
            where: { discord_id: req.user.discordId }
        });

        // Se non registrato, redirect a pagina registrazione
        if (!dipendente) {
            return res.redirect('/admin/registrazione');
        }

        // Aggiungi dati dipendente alla richiesta
        req.dipendente = dipendente;
        next();
    } catch (error) {
        console.error('Errore verifica registrazione:', error);
        res.status(500).send('Errore del server');
    }
};

module.exports = {
    isAuthenticated,
    hasEmployeeRole,
    checkRegistration
};
