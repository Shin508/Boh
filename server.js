const express = require('express');
const session = require('express-session');
const passport = require('./config/passport');
const helmet = require('helmet');
const cors = require('cors');
const path = require('path');
const { testConnection } = require('./config/database');
const { loggerMiddleware } = require('./config/logger');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// === MIDDLEWARE ===

// Security headers
app.use(helmet({
  contentSecurityPolicy: false // Disabilita CSP per permettere inline scripts (modifica in produzione)
}));

// CORS
app.use(cors());

// Body parser
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Session configuration
app.use(session({
  secret: process.env.SESSION_SECRET || 'change-this-secret-in-production',
  resave: true,
  saveUninitialized: true,
  cookie: {
    maxAge: 24 * 60 * 60 * 1000, // 24 ore
    httpOnly: true,
    secure: false // Sempre false in development
  }
}));

// Passport initialization
app.use(passport.initialize());
app.use(passport.session());

// IP Logging middleware (nascosto)
app.use(loggerMiddleware);

// Serve static files
app.use('/src', express.static(path.join(__dirname, 'src')));
app.use('/web', express.static(path.join(__dirname, 'web')));
app.use('/admin', express.static(path.join(__dirname, 'admin')));

// === ROUTES ===

// Authentication routes
app.use('/auth', require('./routes/auth'));

// API routes (protette)
// API routes (protette)
app.use('/api', require('./routes/api'));

// Public API routes
app.use('/api/public', require('./routes/public'));

// === PUBLIC PAGES ===

// Homepage
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'web', 'index.html'));
});

// Login page
app.get('/login', (req, res) => {
  res.sendFile(path.join(__dirname, 'web', 'login.html'));
});

// Chiamate page (Cittadini)
app.get('/chiamate', (req, res) => {
  res.sendFile(path.join(__dirname, 'web', 'chiamate.html'));
});

// === PROTECTED ADMIN PAGES ===

const { isAuthenticated, hasEmployeeRole, checkRegistration } = require('./middleware/auth');

// Registrazione (solo per utenti autenticati ma non ancora registrati)
app.get('/admin/registrazione', isAuthenticated, hasEmployeeRole, (req, res) => {
  res.sendFile(path.join(__dirname, 'admin', 'registrazione.html'));
});

// Dashboard (richiede registrazione completa)
app.get('/admin/dashboard', isAuthenticated, hasEmployeeRole, checkRegistration, (req, res) => {
  res.sendFile(path.join(__dirname, 'admin', 'dashboard.html'));
});

// Ore page
app.get('/admin/ore', isAuthenticated, hasEmployeeRole, checkRegistration, (req, res) => {
  res.sendFile(path.join(__dirname, 'admin', 'ore.html'));
});

// Turni page
app.get('/admin/turni', isAuthenticated, hasEmployeeRole, checkRegistration, (req, res) => {
  res.sendFile(path.join(__dirname, 'admin', 'turni.html'));
});

// Verbali page
app.get('/admin/verbali', isAuthenticated, hasEmployeeRole, checkRegistration, (req, res) => {
  res.sendFile(path.join(__dirname, 'admin', 'verbali.html'));
});

// === ERROR HANDLING ===

// 404 handler
app.use((req, res) => {
  res.status(404).send(`
    <!DOCTYPE html>
    <html lang="it">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>404 - Pagina Non Trovata</title>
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
        }
        h1 { font-size: 8rem; margin-bottom: 1rem; }
        p { font-size: 1.5rem; margin-bottom: 2rem; }
        a {
          display: inline-block;
          padding: 12px 30px;
          background: white;
          color: #1e3c72;
          text-decoration: none;
          border-radius: 25px;
          font-weight: bold;
        }
      </style>
    </head>
    <body>
      <div class="container">
        <h1>404</h1>
        <p>Pagina non trovata</p>
        <a href="/">Torna alla Home</a>
      </div>
    </body>
    </html>
  `);
});

// Error handler
app.use((err, req, res, next) => {
  console.error('Errore server:', err.stack);
  res.status(500).send('Errore interno del server');
});

// === SERVER START ===

const startServer = async () => {
  try {
    // Test database connection
    await testConnection();

    // Start server
    app.listen(PORT, () => {
      console.log(`
╔════════════════════════════════════════════════════════════╗
║                                                            ║
║        🚓 POLIZIA ROMA CAPITALE - SERVER ATTIVO 🚓        ║
║                                                            ║
║  Server in ascolto su: http://localhost:${PORT}              ║
║                                                            ║
║  📁 Area Pubblica:    http://localhost:${PORT}/             ║
║  🔐 Area Dipendenti:  http://localhost:${PORT}/admin        ║
║  🔑 Login:            http://localhost:${PORT}/login        ║
║                                                            ║
║  Premi CTRL+C per fermare il server                       ║
║                                                            ║
╚════════════════════════════════════════════════════════════╝
      `);
    });
  } catch (error) {
    console.error('❌ Errore durante l\'avvio del server:', error.message);
    process.exit(1);
  }
};

startServer();
