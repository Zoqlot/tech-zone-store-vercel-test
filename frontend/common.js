// common.js — loaded on EVERY page (index.html, products.html, about.html)
(function () {
    'use strict';

    const navbar = document.getElementById('navbar');

    // ---------------------------------------------------------------
    // Dark / Light Mode Toggle with LocalStorage Persistence
    // ---------------------------------------------------------------
    const themeToggleBtn = document.getElementById('themeToggle');
    let savedTheme = null;
    try {
        savedTheme = localStorage.getItem('techzone-theme');
    } catch (err) { /* storage blocked: fall back to dark */ }

    function saveTheme(value) {
        try {
            localStorage.setItem('techzone-theme', value);
        } catch (err) { /* ignore */ }
    }

    if (savedTheme === 'light') {
        document.documentElement.setAttribute('data-theme', 'light');
        if (themeToggleBtn) themeToggleBtn.title = 'Switch to Dark Mode';
    }

    if (themeToggleBtn) {
        themeToggleBtn.addEventListener('click', () => {
            const isLight = document.documentElement.getAttribute('data-theme') === 'light';
            if (isLight) {
                document.documentElement.removeAttribute('data-theme');
                saveTheme('dark');
                themeToggleBtn.title = 'Switch to Light Mode';
            } else {
                document.documentElement.setAttribute('data-theme', 'light');
                saveTheme('light');
                themeToggleBtn.title = 'Switch to Dark Mode';
            }
        });
    }

    // ---------------------------------------------------------------
    // Slow Motion Smooth Scroll
    // ---------------------------------------------------------------
    function slowScrollTo(targetPosition, duration = 1400) {
        const startPosition = window.scrollY;
        const distance = targetPosition - startPosition;
        let startTime = null;

        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            window.scrollTo(0, targetPosition);
            return;
        }

        function easeInOutCubic(t) {
            return t < 0.5
                ? 4 * t * t * t
                : 1 - Math.pow(-2 * t + 2, 3) / 2;
        }

        function animation(currentTime) {
            if (startTime === null) startTime = currentTime;
            const timeElapsed = currentTime - startTime;
            const progress = Math.min(timeElapsed / duration, 1);
            const ease = easeInOutCubic(progress);

            window.scrollTo(0, startPosition + distance * ease);

            if (timeElapsed < duration) {
                requestAnimationFrame(animation);
            }
        }

        requestAnimationFrame(animation);
    }

    document.querySelectorAll('a[href^="#"]').forEach(link => {
        link.addEventListener('click', (e) => {
            const targetId = link.getAttribute('href');
            if (targetId.length > 1) {
                let targetElement = null;
                try {
                    targetElement = document.querySelector(targetId);
                } catch (err) { /* invalid selector */ }
                if (targetElement) {
                    e.preventDefault();
                    slowScrollTo(targetElement.offsetTop - 60, 1400);
                }
            }
        });
    });

    window.addEventListener('load', () => {
        if (location.hash.length > 1) {
            const target = document.getElementById(decodeURIComponent(location.hash.slice(1)));
            if (target) window.scrollTo(0, target.offsetTop - 60);
        }
    });

    // ---------------------------------------------------------------
    // Navbar "scrolled" state
    // ---------------------------------------------------------------
    function updateNavbar() {
        if (navbar) navbar.classList.toggle('scrolled', window.scrollY > 30);
    }
    window.addEventListener('scroll', updateNavbar);
    updateNavbar();

    // ---------------------------------------------------------------
    // Save Cart Items to LocalStorage for checkout.html
    // ---------------------------------------------------------------
    document.addEventListener('techzone:add-to-cart', (e) => {
        const { product, quantity } = e.detail;
        const STORAGE_KEY = 'techzoneCart';
        let cart = [];

        try {
            cart = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
        } catch (err) {
            cart = [];
        }

        const existing = cart.find(item => item.id === product.id);
        if (existing) {
            existing.quantity += quantity;
        } else {
            cart.push({
                id: product.id,
                name: product.name,
                price: product.price,
                quantity: quantity,
                image: product.image || 'pics/tech_zone.png'
            });
        }

        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
        } catch (err) { /* ignore */ }
    });

    window.TechZone = window.TechZone || {};
    window.TechZone.slowScrollTo = slowScrollTo;
})();

/* ================================================================
   AUTH + CART NAVBAR EXTRAS  (added for the Log In / Register / Cart pages)
   - Adds a Cart icon with item-count badge and a Log In / Log Out control
     to the navbar's .nav-actions on every page that loads common.js.
   - Exposes window.TechZone.auth.getSession() / logout() for other scripts.
   ================================================================ */
(function () {
    'use strict';

    const SESSION_KEY = 'techzoneSession';
    const CART_KEY = 'techzoneCart';

    function getSession() {
        for (const name of ['localStorage', 'sessionStorage']) {
            try {
                const raw = window[name].getItem(SESSION_KEY);
                if (raw) {
                    const s = JSON.parse(raw);
                    if (s && s.email) return s;
                }
            } catch (err) { /* storage blocked or bad JSON */ }
        }
        return null;
    }

    function logout() {
        ['localStorage', 'sessionStorage'].forEach(name => {
            try { window[name].removeItem(SESSION_KEY); } catch (err) { /* ignore */ }
        });
        renderAuth();
        document.dispatchEvent(new CustomEvent('techzone:auth-changed'));
    }

    function getCartCount() {
        try {
            const items = JSON.parse(localStorage.getItem(CART_KEY)) || [];
            return items.reduce((n, i) => n + (Number(i.quantity) || 0), 0);
        } catch (err) { return 0; }
    }

    window.TechZone = window.TechZone || {};
    window.TechZone.auth = { getSession, logout };
    window.TechZone.getCartCount = getCartCount;

    const actions = document.querySelector('.nav-actions');
    if (!actions) return;

    // Styles for the injected controls (kept here so landing.css stays untouched)
    const style = document.createElement('style');
    style.textContent = `
        .nav-icon-link { position: relative; width: 40px; height: 40px; border-radius: 8px; border: 1px solid var(--border);
            background: var(--bg-surface); color: var(--text); display: inline-flex; align-items: center; justify-content: center;
            text-decoration: none; transition: all 0.25s ease; flex-shrink: 0; }
        .nav-icon-link:hover, .nav-icon-link.active { border-color: var(--accent); color: var(--accent); transform: translateY(-1px); }
        .nav-icon-link svg { width: 19px; height: 19px; }
        .cart-badge { position: absolute; top: -7px; right: -7px; min-width: 18px; height: 18px; padding: 0 5px; border-radius: 9px;
            background: #ffc400; color: #111; font-size: 0.7rem; font-weight: 800; line-height: 18px; text-align: center; }
        .cart-badge[hidden] { display: none; }
        .nav-auth { display: flex; align-items: center; gap: 8px; }
        .nav-login, .nav-logout { padding: 8px 14px; border-radius: 8px; border: 1px solid var(--border); background: transparent;
            color: var(--text); font: inherit; font-size: 0.88rem; font-weight: 600; text-decoration: none; cursor: pointer;
            white-space: nowrap; transition: all 0.25s ease; }
        .nav-login:hover, .nav-logout:hover { border-color: var(--accent); color: var(--accent); }
        .nav-user { max-width: 120px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 0.88rem; color: var(--muted); }
        @media (max-width: 900px) { .nav-user { display: none; } }
        @media (max-width: 576px) { .nav-login, .nav-logout { padding: 7px 10px; font-size: 0.8rem; } }
    `;
    document.head.appendChild(style);

    const cta = actions.querySelector('.nav-cta');

    const cartLink = document.createElement('a');
    cartLink.href = 'cart.html';
    cartLink.className = 'nav-icon-link';
    cartLink.setAttribute('aria-label', 'Shopping cart');
    cartLink.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/><path d="M2 3h3l2.5 12.5a1 1 0 0 0 1 .8h9.2a1 1 0 0 0 1-.8L20.5 8H6"/></svg><span class="cart-badge" hidden></span>';
    if (/cart\.html$/i.test(location.pathname)) cartLink.classList.add('active');

    const authBox = document.createElement('div');
    authBox.className = 'nav-auth';

    actions.insertBefore(cartLink, cta);
    actions.insertBefore(authBox, cta);

    function renderBadge() {
        const badge = cartLink.querySelector('.cart-badge');
        const n = getCartCount();
        badge.textContent = n > 99 ? '99+' : String(n);
        badge.hidden = n === 0;
        cartLink.setAttribute('aria-label', 'Shopping cart, ' + n + (n === 1 ? ' item' : ' items'));
    }

    function renderAuth() {
        authBox.replaceChildren();
        const session = getSession();
        const isAdmin = Boolean(session && session.role === 'admin');
        document.querySelectorAll('a[href="manage.html"]').forEach(link => {
            link.hidden = !isAdmin;
            link.style.display = isAdmin ? '' : 'none';
        });

        if (session) {
            const user = document.createElement('span');
            user.className = 'nav-user';
            user.textContent = 'Hi, ' + String(session.name || '').split(' ')[0];
            const out = document.createElement('button');
            out.type = 'button';
            out.className = 'nav-logout';
            out.textContent = 'Log Out';
            out.addEventListener('click', logout);
            authBox.append(user, out);
        } else {
            const login = document.createElement('a');
            login.href = 'login.html';
            login.className = 'nav-login';
            login.textContent = 'Log In';
            if (/(login|register)\.html$/i.test(location.pathname)) login.classList.add('active');
            authBox.appendChild(login);
        }
    }

    renderBadge();
    renderAuth();

    // Registered after the add-to-cart listener above, so the cart is already saved when this runs
    document.addEventListener('techzone:add-to-cart', renderBadge);
    document.addEventListener('techzone:cart-updated', renderBadge);
    window.addEventListener('storage', () => { renderBadge(); renderAuth(); });
})();
