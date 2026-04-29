(function () {
    const msgEl = document.getElementById('signin-msg');
    const formLogin = document.getElementById('form-login');
    const formRegister = document.getElementById('form-register');
    const tabs = document.querySelectorAll('.signin-tab');
    const googleBtnHost = document.getElementById('google-btn-host');
    const googleHint = document.getElementById('google-hint');

    const CLIENT_ID = (document.body.getAttribute('data-google-client-id') || '').trim();

    function showMsg(text, isError) {
        msgEl.hidden = false;
        msgEl.textContent = text;
        msgEl.className = 'signin-msg ' + (isError ? 'signin-msg-error' : 'signin-msg-success');
    }

    function clearMsg() {
        msgEl.hidden = true;
        msgEl.textContent = '';
    }

    function persistSession(token, name) {
        localStorage.setItem('clientToken', token);
        localStorage.setItem('clientName', name);
    }

    function redirectHome() {
        window.location.href = 'index.html';
    }

    tabs.forEach((tab) => {
        tab.addEventListener('click', () => {
            tabs.forEach((t) => t.classList.remove('active'));
            tab.classList.add('active');
            const which = tab.getAttribute('data-tab');
            formLogin.classList.toggle('hidden', which !== 'login');
            formRegister.classList.toggle('hidden', which !== 'register');
            clearMsg();
        });
    });

    formLogin.addEventListener('submit', async (e) => {
        e.preventDefault();
        clearMsg();
        const name = document.getElementById('login-name').value.trim();
        const password = document.getElementById('login-password').value;
        try {
            const res = await fetch('/api/client/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, password })
            });
            const data = await res.json().catch(() => ({}));
            if (!res.ok) {
                showMsg(data.error || 'Connexion impossible.', true);
                return;
            }
            persistSession(data.token, data.name);
            showMsg('Connexion réussie. Redirection…', false);
            setTimeout(redirectHome, 600);
        } catch {
            showMsg('Erreur réseau.', true);
        }
    });

    formRegister.addEventListener('submit', async (e) => {
        e.preventDefault();
        clearMsg();
        const name = document.getElementById('reg-name').value.trim();
        const password = document.getElementById('reg-password').value;
        const password2 = document.getElementById('reg-password2').value;
        if (password !== password2) {
            showMsg('Les mots de passe ne correspondent pas.', true);
            return;
        }
        try {
            const res = await fetch('/api/client/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, password })
            });
            const data = await res.json().catch(() => ({}));
            if (!res.ok) {
                showMsg(data.error || 'Inscription impossible.', true);
                return;
            }
            persistSession(data.token, data.name);
            showMsg('Compte créé. Redirection…', false);
            setTimeout(redirectHome, 600);
        } catch {
            showMsg('Erreur réseau.', true);
        }
    });

    window.onGoogleCredential = async function (response) {
        clearMsg();
        if (!response || !response.credential) {
            showMsg('Réponse Google invalide.', true);
            return;
        }
        try {
            const res = await fetch('/api/client/google', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ credential: response.credential })
            });
            const data = await res.json().catch(() => ({}));
            if (!res.ok) {
                showMsg(data.error || 'Connexion Google impossible.', true);
                return;
            }
            persistSession(data.token, data.name);
            showMsg('Connecté avec Google. Redirection…', false);
            setTimeout(redirectHome, 600);
        } catch {
            showMsg('Erreur réseau.', true);
        }
    };

    function initGoogle() {
        if (!CLIENT_ID || !window.google || !google.accounts || !google.accounts.id) {
            return;
        }
        googleHint.style.display = 'none';
        google.accounts.id.initialize({
            client_id: CLIENT_ID,
            callback: window.onGoogleCredential,
            auto_select: false
        });
        google.accounts.id.renderButton(googleBtnHost, {
            type: 'standard',
            theme: 'filled_blue',
            size: 'large',
            text: 'continue_with',
            shape: 'rectangular',
            locale: 'fr'
        });
    }

    function tryInitGoogle() {
        if (CLIENT_ID) {
            const t = setInterval(() => {
                if (window.google && google.accounts) {
                    clearInterval(t);
                    initGoogle();
                }
            }, 100);
            setTimeout(() => clearInterval(t), 8000);
        }
    }

    document.addEventListener('DOMContentLoaded', tryInitGoogle);

    const hamburger = document.querySelector('.hamburger');
    const navMenu = document.querySelector('.nav-menu');
    if (hamburger && navMenu) {
        hamburger.addEventListener('click', () => {
            navMenu.classList.toggle('active');
            hamburger.classList.toggle('active');
        });
    }

    const token = localStorage.getItem('clientToken');
    if (token) {
        fetch('/api/client/me', { headers: { Authorization: 'Bearer ' + token } })
            .then((r) => (r.ok ? r.json() : null))
            .then((u) => {
                if (u && u.name) {
                    showMsg('Vous êtes déjà connecté en tant que « ' + u.name + ' ». Vous pouvez retourner au site ou vous reconnecter.', false);
                }
            })
            .catch(() => {});
    }
})();
