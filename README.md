# 🚓 Polizia Roma Capitale - Sito Ufficiale

Sito web istituzionale per la Polizia Roma Capitale con area dipendenti protetta tramite autenticazione Discord.

## 📋 Descrizione

Questo progetto è un sito web completo che include:
- **Area Pubblica**: Sito vetrina istituzionale accessibile a tutti
- **Area Riservata Dipendenti**: Protetta con autenticazione Discord OAuth2 basata sui ruoli
- **Database MySQL**: Gestione ore lavorate, turni e verbali dei dipendenti
- **Sistema di Logging**: Tracciamento sicuro delle visite con notifiche Discord

## 🏗️ Struttura del Progetto

```
Polizia Roma Capitale/
├── web/                    # Pagine pubbliche HTML
│   ├── index.html         # Homepage
│   ├── storia.html        # Storia del corpo
│   ├── funzionari.html    # Funzionari
│   ├── parco-mezzi.html   # Parco mezzi
│   ├── missione.html      # Missione e valori
│   ├── notizie.html       # Notizie
│   └── login.html         # Pagina login Discord
├── admin/                  # Area riservata dipendenti
│   ├── registrazione.html # Registrazione primo accesso
│   ├── dashboard.html     # Dashboard dipendenti
│   ├── ore.html          # Gestione ore lavorate
│   ├── turni.html        # Gestione turni
│   └── verbali.html      # Gestione verbali
├── src/                    # Assets (CSS, JS, immagini)
│   ├── css/
│   │   ├── style.css     # Stili globali
│   │   └── admin.css     # Stili area admin
│   └── js/
│       ├── main.js       # Script pubblico
│       └── admin-auth.js # Autenticazione admin
├── config/                 # Configurazioni backend
│   ├── passport.js       # Discord OAuth2
│   ├── database.js       # Connessione MySQL
│   └── logger.js         # Sistema logging IP
├── middleware/
│   └── auth.js           # Middleware autenticazione
├── routes/
│   ├── auth.js           # Route autenticazione
│   └── api.js            # API endpoints
├── models/                 # Modelli database
│   ├── Dipendenti.js     # Profili dipendenti
│   ├── Ore.js            # Ore lavorate
│   ├── Turni.js          # Turni
│   └── Verbali.js        # Verbali
├── server.js              # Server Express principale
├── init-db.js            # Script inizializzazione DB
├── package.json          # Dipendenze Node.js
├── .env.example          # Template configurazione
├── .htaccess             # Clean URLs Apache
└── .gitignore            # File da ignorare
```

## 🚀 Installazione

### Prerequisiti

- **Node.js** (v16 o superiore)
- **MySQL** (v5.7 o superiore)
- **XAMPP** o server Apache con PHP (per .htaccess)
- **Account Discord Developer** per OAuth2

### 1. Clona il Repository

```bash
cd "d:\Programmi\xampp\htdocs\Polizia Roma Capitale"
```

### 2. Installa Dipendenze

```bash
npm install
```

### 3. Configura Discord OAuth2

1. Vai su [Discord Developer Portal](https://discord.com/developers/applications)
2. Crea una nuova applicazione
3. Vai su **OAuth2** → **General**
4. Copia `CLIENT_ID` e `CLIENT_SECRET`
5. Aggiungi Redirect URI: `http://localhost:3000/auth/discord/callback`
6. Vai su **Bot** e crea un bot (opzionale, per verificare ruoli)

### 4. Configura Database MySQL

Crea un database MySQL:

```sql
CREATE DATABASE polizia_roma CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### 5. Configura Variabili d'Ambiente

Copia `.env.example` in `.env`:

```bash
copy .env.example .env
```

Modifica `.env` con i tuoi dati:

```env
# Server Configuration
PORT=3000
NODE_ENV=development

# Discord OAuth2 Configuration
DISCORD_CLIENT_ID=il_tuo_client_id
DISCORD_CLIENT_SECRET=il_tuo_client_secret
DISCORD_CALLBACK_URL=http://localhost:3000/auth/discord/callback
DISCORD_GUILD_ID=id_del_tuo_server_discord
DISCORD_EMPLOYEE_ROLE=Nome del Ruolo Dipendente

# Session Secret (genera una stringa casuale sicura)
SESSION_SECRET=una_stringa_casuale_molto_lunga_e_sicura

# Database MySQL Configuration
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=la_tua_password
DB_NAME=polizia_roma

# Discord Webhook per Logging
DISCORD_WEBHOOK_URL=https://discord.com/api/webhooks/...
```

### 6. Inizializza Database

```bash
npm run init-db
```

Questo comando creerà automaticamente le tabelle:
- `dipendenti` - Profili utenti registrati
- `ore` - Ore lavorate
- `turni` - Turni assegnati
- `verbali` - Verbali caricati

### 7. Avvia il Server

```bash
npm start
```

Il server sarà disponibile su: **http://localhost:3000**

## 🔐 Autenticazione e Sicurezza

### Flow di Autenticazione

1. **Login Discord**: L'utente clicca "Accedi con Discord"
2. **OAuth2**: Redirect a Discord per autorizzazione
3. **Verifica Ruolo**: Il server verifica se l'utente ha il ruolo dipendente nel server Discord
4. **Registrazione**: Se è il primo accesso, l'utente completa la registrazione (nome, cognome, data di nascita)
5. **Accesso Dashboard**: L'utente accede all'area riservata

### Protezione Route

- **Lato Server**: Middleware `isAuthenticated` e `hasEmployeeRole` proteggono tutte le route `/admin/*`
- **Lato Client**: Script `admin-auth.js` verifica autenticazione e redirect a login se necessario
- **Database**: Middleware `checkRegistration` verifica che l'utente abbia completato la registrazione

### Sistema di Logging

Il sistema traccia automaticamente:
- IP del visitatore
- Pagina visitata
- Timestamp
- User Agent
- Referer

Le informazioni vengono inviate a un webhook Discord in modo **nascosto e sicuro** (server-side only).

## 📊 Schema Database

### Tabella `dipendenti`

| Campo | Tipo | Descrizione |
|-------|------|-------------|
| id | INT | Primary Key |
| discord_id | VARCHAR(100) | Discord User ID (UNIQUE) |
| discord_username | VARCHAR(255) | Nome Discord |
| discord_avatar | VARCHAR(500) | URL avatar Discord |
| nome | VARCHAR(100) | Nome reale |
| cognome | VARCHAR(100) | Cognome |
| data_nascita | DATE | Data di nascita |
| created_at | TIMESTAMP | Data creazione |
| updated_at | TIMESTAMP | Data aggiornamento |

### Tabella `ore`

| Campo | Tipo | Descrizione |
|-------|------|-------------|
| id | INT | Primary Key |
| dipendente_id | VARCHAR(100) | FK → dipendenti.discord_id |
| data | DATE | Data ore lavorate |
| ore_lavorate | DECIMAL(5,2) | Numero ore |
| note | TEXT | Note opzionali |
| created_at | TIMESTAMP | Data creazione |
| updated_at | TIMESTAMP | Data aggiornamento |

### Tabella `turni`

| Campo | Tipo | Descrizione |
|-------|------|-------------|
| id | INT | Primary Key |
| dipendente_id | VARCHAR(100) | FK → dipendenti.discord_id |
| data_inizio | DATETIME | Data/ora inizio |
| data_fine | DATETIME | Data/ora fine |
| tipo_turno | ENUM | Mattina/Pomeriggio/Notte |
| note | TEXT | Note opzionali |
| created_at | TIMESTAMP | Data creazione |
| updated_at | TIMESTAMP | Data aggiornamento |

### Tabella `verbali`

| Campo | Tipo | Descrizione |
|-------|------|-------------|
| id | INT | Primary Key |
| dipendente_id | VARCHAR(100) | FK → dipendenti.discord_id |
| titolo | VARCHAR(255) | Titolo verbale |
| contenuto | LONGTEXT | Contenuto completo |
| data_evento | DATE | Data evento |
| created_at | TIMESTAMP | Data creazione |
| updated_at | TIMESTAMP | Data aggiornamento |

## 🎨 Design

Il sito utilizza uno stile **moderno, semplice e pulito** con:
- Palette di colori istituzionali (blu scuro, grigio, bianco)
- Navbar professionale con dropdown menu
- Layout responsive
- Animazioni discrete
- URL puliti senza estensioni (tramite .htaccess)

## 📡 API Endpoints

### Autenticazione

- `GET /auth/discord` - Inizia OAuth2 flow
- `GET /auth/discord/callback` - Callback Discord
- `GET /auth/logout` - Logout
- `GET /api/auth/check` - Verifica autenticazione

### Utente

- `GET /api/user/profile` - Profilo utente corrente
- `POST /api/user/register` - Registrazione primo accesso
- `GET /api/user/check-registration` - Verifica registrazione

### Ore

- `GET /api/ore` - Lista ore del dipendente
- `POST /api/ore` - Carica ore lavorate

### Turni

- `GET /api/turni` - Lista turni del dipendente
- `POST /api/turni` - Carica turno

### Verbali

- `GET /api/verbali` - Lista verbali del dipendente
- `POST /api/verbali` - Carica verbale

## 🛠️ Tecnologie Utilizzate

### Backend
- **Node.js** - Runtime JavaScript
- **Express** - Framework web
- **Passport.js** - Autenticazione
- **Sequelize** - ORM per MySQL
- **Helmet** - Security headers
- **Axios** - HTTP client

### Frontend
- **HTML5** - Markup
- **CSS3** - Styling
- **Vanilla JavaScript** - Interattività

### Database
- **MySQL** - Database relazionale

## 📝 Note Importanti

1. **Sicurezza**: Il file `.env` contiene informazioni sensibili e **NON deve essere committato** su Git
2. **Discord Webhook**: L'URL del webhook per il logging è nascosto nel codice server-side
3. **Clean URLs**: Il file `.htaccess` rimuove le estensioni `.html` dagli URL
4. **Ruoli Discord**: Assicurati che il ruolo specificato in `DISCORD_EMPLOYEE_ROLE` esista nel tuo server Discord
5. **HTTPS**: In produzione, abilita HTTPS e modifica `cookie.secure` in `server.js`

## 🐛 Troubleshooting

### Errore connessione database
- Verifica che MySQL sia in esecuzione
- Controlla le credenziali in `.env`
- Assicurati che il database `polizia_roma` esista

### Errore autenticazione Discord
- Verifica `CLIENT_ID` e `CLIENT_SECRET` in `.env`
- Controlla che il Redirect URI sia corretto nel Discord Developer Portal
- Verifica che `DISCORD_GUILD_ID` e `DISCORD_EMPLOYEE_ROLE` siano corretti

### URL non puliti
- Assicurati che il modulo `mod_rewrite` di Apache sia abilitato
- Verifica che il file `.htaccess` sia nella root del progetto

## 👨‍💻 Supporto

Per problemi o domande, contatta l'amministratore del sistema.

## 📄 Licenza

© 2024 Polizia Roma Capitale. Tutti i diritti riservati.
