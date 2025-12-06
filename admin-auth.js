// Protezione client-side per area admin
// Verifica autenticazione e carica dati utente

(async function () {
    try {
        // Verifica autenticazione
        const response = await fetch('/api/auth/check');

        if (!response.ok) {
            // Non autenticato - redirect a login
            window.location.href = '/login';
            return;
        }

        const data = await response.json();

        if (!data.authenticated || !data.user.hasEmployeeRole) {
            // Non autorizzato
            window.location.href = '/login';
            return;
        }

        // Utente autenticato - carica profilo solo se non siamo sulla pagina di registrazione
        if (!window.location.pathname.includes('/registrazione')) {
            await loadUserProfile();
        }

    } catch (error) {
        console.error('Errore verifica autenticazione:', error);
        window.location.href = '/login';
    }
})();

// Carica profilo utente e popola header
async function loadUserProfile() {
    try {
        const response = await fetch('/api/user/profile');

        if (response.ok) {
            const data = await response.json();
            const dipendente = data.dipendente;

            // Popola navbar user profile
            const userAvatar = document.querySelector('.navbar-user-avatar');
            const userName = document.querySelector('.navbar-user-name');

            if (userAvatar && dipendente.discord_avatar) {
                userAvatar.src = dipendente.discord_avatar;
                userAvatar.alt = `${dipendente.nome} ${dipendente.cognome}`;
            }

            if (userName) {
                userName.textContent = `${dipendente.nome} ${dipendente.cognome}`;
            }

            // Salva dati utente globalmente per uso nei form
            window.currentUser = dipendente;

        } else if (response.status === 404 || response.status === 500) {
            // Utente non registrato - redirect a registrazione solo se non ci siamo già
            if (window.location.pathname !== '/admin/registrazione') {
                window.location.href = '/admin/registrazione';
            }
        }
    } catch (error) {
        console.error('Errore caricamento profilo:', error);
    }
}

// Funzione helper per mostrare alert
function showAlert(message, type = 'info') {
    const alertDiv = document.createElement('div');
    alertDiv.className = `alert alert-${type}`;
    alertDiv.textContent = message;

    const container = document.querySelector('.admin-container') || document.body;
    container.insertBefore(alertDiv, container.firstChild);

    // Rimuovi dopo 5 secondi
    setTimeout(() => {
        alertDiv.remove();
    }, 5000);
}

// Esporta funzioni globalmente
window.showAlert = showAlert;
window.loadUserProfile = loadUserProfile;
