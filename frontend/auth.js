// auth.js — loaded ONLY on login.html and register.html
// Demo-grade front-end auth: accounts live in localStorage (no server in phase 1).
// Passwords are salted + SHA-256 hashed so they are never stored as plain text.
(function () {
    'use strict';

    const USERS_KEY = 'techzoneUsers';
    const SESSION_KEY = 'techzoneSession';
    const params = new URLSearchParams(window.location.search);
    const ADMIN_EMAIL = 'mohamed.allam.0406@gmail.com';
    const ADMIN_PASSWORD_SALT = 'techzone-demo-admin-v1';
    const ADMIN_PASSWORD_HASH = 'a28f25b107f60b19f735275b0eeda07c60b491f1feea8ca25caef1bb6cae7e74';
    const ADMIN_NAME = 'Mohamed';
    const adminLoginAttempt = params.get('admin') === '1';

    // ---------------- helpers ----------------
    function readUsers() {
        try {
            const list = JSON.parse(localStorage.getItem(USERS_KEY));
            return Array.isArray(list) ? list : [];
        } catch (err) { return []; }
    }

    function writeUsers(list) {
        try { localStorage.setItem(USERS_KEY, JSON.stringify(list)); return true; }
        catch (err) { return false; }
    }

    function randomSalt() {
        if (window.crypto && crypto.getRandomValues) {
            return Array.from(crypto.getRandomValues(new Uint8Array(16)), b => b.toString(16).padStart(2, '0')).join('');
        }
        return String(Math.random()).slice(2) + Date.now();
    }

    async function hashPassword(password, salt) {
        const data = salt + ':' + password;
        if (window.crypto && crypto.subtle) {
            const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(data));
            return Array.from(new Uint8Array(buf), b => b.toString(16).padStart(2, '0')).join('');
        }
        let h = 5381; // fallback for browsers without crypto.subtle
        for (let i = 0; i < data.length; i++) h = ((h << 5) + h + data.charCodeAt(i)) | 0;
        return 'x' + (h >>> 0).toString(16);
    }

    // Only allow redirects to local pages such as checkout.html (blocks open-redirects)
    function safeNext() {
        const next = params.get('next');
        return next && /^[a-z0-9_-]+\.html(#[\w-]+)?$/i.test(next) ? next : 'index.html';
    }

    function showAlert(type, message) {
        const box = document.getElementById('formAlert');
        if (!box) return;
        box.textContent = message;
        box.className = 'form-alert ' + (type === 'success' ? 'is-success' : 'is-error');
        box.hidden = false;
    }

    function setError(form, name, message) {
        const input = form.elements[name];
        const out = document.getElementById(name + '-error');
        if (out) out.textContent = message;
        input.classList.toggle('is-invalid', Boolean(message));
        input.setAttribute('aria-invalid', message ? 'true' : 'false');
    }

    const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    // ---------------- shared wiring ----------------
    // Keep ?next=... when switching between Log In and Register
    const next = params.get('next');
    if (next) {
        document.querySelectorAll('[data-keep-next]').forEach(a => {
            a.href += '?next=' + encodeURIComponent(next);
        });
    }

    // Show / hide password buttons
    document.querySelectorAll('.pw-toggle').forEach(btn => {
        btn.addEventListener('click', () => {
            const input = document.getElementById(btn.dataset.target);
            const show = input.type === 'password';
            input.type = show ? 'text' : 'password';
            btn.textContent = show ? 'Hide' : 'Show';
            btn.setAttribute('aria-pressed', String(show));
        });
    });

    // Already logged in? Skip the form.
    const existing = window.TechZone && window.TechZone.auth && window.TechZone.auth.getSession();
    if (existing && (existing.role === 'admin' || !adminLoginAttempt)) {
        window.location.replace(safeNext());
        return;
    }

    // Wires blur/input validation for a validators map; returns validate-all fn
    function wireValidation(form, validators) {
        const run = name => {
            const field = form.elements[name];
            const value = field.type === 'checkbox' ? field.checked : field.value;
            const message = validators[name](value, form);
            setError(form, name, message);
            return message === '';
        };
        Object.keys(validators).forEach(name => {
            const field = form.elements[name];
            field.addEventListener(field.type === 'checkbox' ? 'change' : 'blur', () => run(name));
            field.addEventListener('input', () => { if (field.classList.contains('is-invalid')) run(name); });
        });
        return () => {
            let first = null;
            Object.keys(validators).forEach(name => { if (!run(name) && !first) first = form.elements[name]; });
            if (first) first.focus();
            return first === null;
        };
    }

    // ================= REGISTER =================
    const registerForm = document.getElementById('register-form');
    if (registerForm) {
        const validators = {
            fullName: v => {
                v = v.trim();
                if (!v) return 'Please enter your full name.';
                if (v.length < 3) return 'Name must be at least 3 characters.';
                if (!/^[\p{L}\s.'-]+$/u.test(v)) return 'Name can only contain letters and spaces.';
                return '';
            },
            email: v => {
                v = v.trim();
                if (!v) return 'Please enter your email address.';
                return EMAIL_RE.test(v) ? '' : 'Please enter a valid email address.';
            },
            phone: v => {
                v = v.trim();
                if (!v) return 'Please enter your phone number.';
                return /^\+?\d{10,15}$/.test(v.replace(/[\s-]/g, '')) ? '' : 'Enter a valid phone number (10 to 15 digits).';
            },
            password: v => {
                if (!v) return 'Please create a password.';
                if (v.length < 8) return 'Password must be at least 8 characters.';
                if (!/[A-Za-z]/.test(v) || !/\d/.test(v)) return 'Use both letters and numbers.';
                return '';
            },
            confirmPassword: (v, form) => {
                if (!v) return 'Please confirm your password.';
                return v === form.elements.password.value ? '' : 'Passwords do not match.';
            },
            terms: checked => (checked ? '' : 'You must accept the terms to continue.')
        };
        const validateAll = wireValidation(registerForm, validators);

        // Password strength meter
        const bar = document.getElementById('strengthBar');
        const text = document.getElementById('strengthText');
        const LEVELS = [
            ['', '0%', ''],
            ['Weak', '25%', '#ff6b6b'],
            ['Fair', '50%', '#ffa94d'],
            ['Good', '75%', '#ffc400'],
            ['Strong', '100%', '#3ddc97']
        ];
        registerForm.elements.password.addEventListener('input', e => {
            const pw = e.target.value;
            let score = 0;
            if (pw.length >= 8) score++;
            if (pw.length >= 12) score++;
            if (/[a-z]/.test(pw) && /[A-Z]/.test(pw) && /\d/.test(pw)) score++;
            if (/[^A-Za-z0-9]/.test(pw)) score++;
            if (!pw) score = 0; else score = Math.max(score, 1);
            const [label, width, color] = LEVELS[score];
            bar.style.width = width;
            bar.style.background = color;
            text.textContent = label ? 'Password strength: ' + label : '';
            if (registerForm.elements.confirmPassword.classList.contains('is-invalid') ||
                registerForm.elements.confirmPassword.value) {
                setError(registerForm, 'confirmPassword', validators.confirmPassword(registerForm.elements.confirmPassword.value, registerForm));
            }
        });

        registerForm.addEventListener('submit', async e => {
            e.preventDefault();
            document.getElementById('formAlert').hidden = true;
            if (!validateAll()) return;

            const btn = document.getElementById('submitBtn');
            btn.disabled = true;
            try {
                const email = registerForm.elements.email.value.trim().toLowerCase();
                const users = readUsers();
                if (users.some(u => u.email === email)) {
                    setError(registerForm, 'email', 'An account with this email already exists. Try logging in.');
                    registerForm.elements.email.focus();
                    return;
                }
                const salt = randomSalt();
                users.push({
                    id: 'u' + Date.now(),
                    name: registerForm.elements.fullName.value.trim().replace(/\s+/g, ' '),
                    email: email,
                    phone: registerForm.elements.phone.value.trim(),
                    salt: salt,
                    hash: await hashPassword(registerForm.elements.password.value, salt),
                    createdAt: new Date().toISOString()
                });
                if (!writeUsers(users)) {
                    showAlert('error', 'Could not save your account. Please make sure browser storage is enabled.');
                    return;
                }
                const q = new URLSearchParams({ registered: '1' });
                if (next) q.set('next', next);
                window.location.href = 'login.html?' + q.toString();
            } finally {
                btn.disabled = false;
            }
        });
    }

    // ================= LOGIN =================
    const loginForm = document.getElementById('login-form');
    if (loginForm) {
        if (params.get('registered') === '1') {
            showAlert('success', 'Account created successfully! Please log in.');
        } else if (adminLoginAttempt) {
            showAlert('error', 'Admin access only. Please log in with the administrator account.');
        } else if (next) {
            showAlert('error', 'Please log in to continue.');
        }

        const validators = {
            email: v => {
                v = v.trim();
                if (!v) return 'Please enter your email address.';
                return EMAIL_RE.test(v) ? '' : 'Please enter a valid email address.';
            },
            password: v => (v ? '' : 'Please enter your password.')
        };
        const validateAll = wireValidation(loginForm, validators);

        loginForm.addEventListener('submit', async e => {
            e.preventDefault();
            document.getElementById('formAlert').hidden = true;
            if (!validateAll()) return;

            const btn = document.getElementById('submitBtn');
            btn.disabled = true;
            try {
                const email = loginForm.elements.email.value.trim().toLowerCase();
                const password = loginForm.elements.password.value;
                const adminHash = await hashPassword(password, ADMIN_PASSWORD_SALT);

                // Demo administrator account for the local project presentation.
                if (email === ADMIN_EMAIL && adminHash === ADMIN_PASSWORD_HASH) {
                    const adminSession = JSON.stringify({
                        name: ADMIN_NAME,
                        email: ADMIN_EMAIL,
                        role: 'admin'
                    });
                    try {
                        localStorage.removeItem(SESSION_KEY);
                        sessionStorage.removeItem(SESSION_KEY);
                        (loginForm.elements.remember.checked ? localStorage : sessionStorage)
                            .setItem(SESSION_KEY, adminSession);
                    } catch (err) {
                        showAlert('error', 'Could not start your session. Please make sure browser storage is enabled.');
                        return;
                    }
                    window.location.href = safeNext();
                    return;
                }

                if (adminLoginAttempt) {
                    showAlert('error', 'Incorrect administrator email or password.');
                    loginForm.elements.password.value = '';
                    loginForm.elements.password.focus();
                    return;
                }

                const user = readUsers().find(u => u.email === email);
                const hash = user ? await hashPassword(password, user.salt) : null;

                // Same message for unknown email and wrong password (don't reveal which accounts exist)
                if (!user || hash !== user.hash) {
                    showAlert('error', 'Incorrect email or password.');
                    loginForm.elements.password.value = '';
                    loginForm.elements.password.focus();
                    return;
                }

                const session = JSON.stringify({ name: user.name, email: user.email });
                try {
                    localStorage.removeItem(SESSION_KEY);
                    sessionStorage.removeItem(SESSION_KEY);
                    (loginForm.elements.remember.checked ? localStorage : sessionStorage).setItem(SESSION_KEY, session);
                } catch (err) {
                    showAlert('error', 'Could not start your session. Please make sure browser storage is enabled.');
                    return;
                }
                window.location.href = safeNext();
            } finally {
                btn.disabled = false;
            }
        });
    }
})();
