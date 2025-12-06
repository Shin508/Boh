const passport = require('passport');
const DiscordStrategy = require('passport-discord').Strategy;
const axios = require('axios');
require('dotenv').config();

// Configurazione strategia Discord OAuth2
passport.use(new DiscordStrategy({
    clientID: process.env.DISCORD_CLIENT_ID,
    clientSecret: process.env.DISCORD_CLIENT_SECRET,
    callbackURL: process.env.DISCORD_CALLBACK_URL,
    scope: ['identify', 'guilds', 'guilds.members.read']
},
    async (accessToken, refreshToken, profile, done) => {
        try {
            console.log('🔐 Discord OAuth - Inizio autenticazione');
            console.log('👤 Profile ID:', profile.id);
            console.log('👤 Username:', profile.username);

            // Verifica se l'utente ha il ruolo richiesto nel server Discord
            const guildId = process.env.DISCORD_GUILD_ID;
            const employeeRole = process.env.DISCORD_EMPLOYEE_ROLE;

            console.log('🏢 Guild ID:', guildId);
            console.log('👔 Employee Role:', employeeRole);

            // Ottieni i membri del server per verificare i ruoli
            console.log('📡 Richiesta membri del server...');
            const guildMemberResponse = await axios.get(
                `https://discord.com/api/v10/users/@me/guilds/${guildId}/member`,
                {
                    headers: {
                        Authorization: `Bearer ${accessToken}`
                    }
                }
            );

            const member = guildMemberResponse.data;
            console.log('✅ Dati membro ricevuti');
            console.log('🎭 Ruoli utente:', member.roles);

            // Verifica se l'utente ha il ruolo richiesto
            // Supporta sia nome del ruolo che ID del ruolo
            let hasEmployeeRole = false;

            // Se employeeRole è un ID numerico, controlla direttamente
            if (member.roles.includes(employeeRole)) {
                console.log('✅ Ruolo trovato per ID');
                hasEmployeeRole = true;
            } else {
                console.log('🔍 Cerco ruolo per nome...');
                // Altrimenti prova a cercare per nome del ruolo
                const guildResponse = await axios.get(
                    `https://discord.com/api/v10/guilds/${guildId}/roles`,
                    {
                        headers: {
                            Authorization: `Bot ${process.env.DISCORD_BOT_TOKEN || process.env.DISCORD_CLIENT_SECRET}`
                        }
                    }
                ).catch((err) => {
                    console.log('⚠️ Impossibile ottenere ruoli del server:', err.response?.status, err.response?.data);
                    return null;
                });

                if (guildResponse && guildResponse.data) {
                    console.log('📋 Ruoli server ricevuti:', guildResponse.data.length);
                    // Trova il ruolo per nome
                    const employeeRoleObj = guildResponse.data.find(role => role.name === employeeRole);

                    if (employeeRoleObj) {
                        console.log('🎯 Ruolo trovato:', employeeRoleObj.name, '(ID:', employeeRoleObj.id + ')');
                        if (member.roles.includes(employeeRoleObj.id)) {
                            console.log('✅ Utente ha il ruolo!');
                            hasEmployeeRole = true;
                        }
                    } else {
                        console.log('❌ Ruolo non trovato nel server');
                    }
                }
            }

            console.log('🔑 hasEmployeeRole:', hasEmployeeRole);

            // Crea oggetto utente con informazioni Discord
            const user = {
                discordId: profile.id,
                username: profile.username,
                discriminator: profile.discriminator,
                avatar: profile.avatar ? `https://cdn.discordapp.com/avatars/${profile.id}/${profile.avatar}.png` : null,
                hasEmployeeRole: hasEmployeeRole,
                accessToken: accessToken
            };

            console.log('✅ Autenticazione completata con successo');
            return done(null, user);
        } catch (error) {
            console.error('❌ ERRORE durante autenticazione Discord:');
            console.error('📛 Messaggio:', error.message);
            console.error('📊 Status:', error.response?.status);
            console.error('📄 Dati:', error.response?.data);
            console.error('🔍 Stack:', error.stack);
            return done(error, null);
        }
    }
));

// Serializzazione utente nella sessione
passport.serializeUser((user, done) => {
    done(null, user);
});

// Deserializzazione utente dalla sessione
passport.deserializeUser((user, done) => {
    done(null, user);
});

module.exports = passport;
