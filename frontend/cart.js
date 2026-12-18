// cart.js — loaded ONLY on cart.html
// Reads/writes the same localStorage key that common.js fills when "Add to cart" is clicked
// on products.html, and that checkout.js reads: 'techzoneCart'
// Item shape: { id, name, price, quantity, image }
(function () {
    'use strict';

    const CART_KEY = 'techzoneCart';
    const SHIPPING_FEE = 100;   // keep in sync with CONFIG.shippingFee in checkout.js
    const MAX_QTY = 99;
    const FALLBACK_IMG = 'pics/tech_zone.png';

    const list = document.getElementById('cartList');
    const layout = document.getElementById('cartLayout');
    const empty = document.getElementById('cartEmpty');
    const sub = document.getElementById('cartSub');
    const checkoutBtn = document.getElementById('checkoutBtn');
    const checkoutNote = document.getElementById('checkoutNote');

    const priceFormat = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 });
    const formatPrice = v => priceFormat.format(v) + ' EGP';

    // ---------------- storage ----------------
    function loadCart() {
        try {
            const raw = JSON.parse(localStorage.getItem(CART_KEY));
            if (Array.isArray(raw)) {
                return raw.filter(i => i && typeof i.name === 'string' && Number(i.price) >= 0 && Number(i.quantity) >= 1);
            }
        } catch (err) { /* corrupted data: treat as empty */ }
        return [];
    }

    function saveCart(items) {
        try { localStorage.setItem(CART_KEY, JSON.stringify(items)); } catch (err) { /* ignore */ }
        document.dispatchEvent(new CustomEvent('techzone:cart-updated'));
    }

    // ---------------- rendering ----------------
    function el(tag, className, text) {
        const node = document.createElement(tag);
        if (className) node.className = className;
        if (text !== undefined) node.textContent = text;
        return node;
    }

    function createRow(item) {
        const li = el('li', 'cart-item');
        li.dataset.id = item.id;

        const img = el('img', 'cart-item-img');
        img.src = item.image || FALLBACK_IMG;
        img.alt = item.name;
        img.addEventListener('error', () => { img.src = FALLBACK_IMG; }, { once: true });

        const info = el('div', 'cart-item-info');
        info.append(el('h3', 'cart-item-name', item.name), el('p', 'cart-item-unit', formatPrice(Number(item.price)) + ' each'));

        const qty = el('div', 'qty');
        qty.setAttribute('role', 'group');
        qty.setAttribute('aria-label', 'Quantity for ' + item.name);
        const dec = el('button', null, '\u2212');
        dec.type = 'button';
        dec.dataset.action = 'dec';
        dec.setAttribute('aria-label', 'Decrease quantity of ' + item.name);
        dec.disabled = item.quantity <= 1;
        const out = el('output', null, String(item.quantity));
        const inc = el('button', null, '+');
        inc.type = 'button';
        inc.dataset.action = 'inc';
        inc.setAttribute('aria-label', 'Increase quantity of ' + item.name);
        inc.disabled = item.quantity >= MAX_QTY;
        qty.append(dec, out, inc);

        const total = el('p', 'cart-item-total', formatPrice(Number(item.price) * Number(item.quantity)));

        const remove = el('button', 'remove-btn');
        remove.type = 'button';
        remove.dataset.action = 'remove';
        remove.setAttribute('aria-label', 'Remove ' + item.name + ' from cart');
        remove.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14M10 10v6M14 10v6"/></svg>';

        li.append(img, info, qty, total, remove);
        return li;
    }

    function updateCheckoutLink() {
        const session = window.TechZone && window.TechZone.auth && window.TechZone.auth.getSession();
        if (session) {
            checkoutBtn.href = 'checkout.html';
            checkoutNote.textContent = 'Logged in as ' + session.name + '.';
        } else {
            checkoutBtn.href = 'login.html?next=checkout.html';
            checkoutNote.textContent = 'You will be asked to log in before checkout.';
        }
    }

    function render() {
        const items = loadCart();
        const hasItems = items.length > 0;
        layout.hidden = !hasItems;
        empty.hidden = hasItems;

        const count = items.reduce((n, i) => n + Number(i.quantity), 0);
        sub.textContent = hasItems
            ? count + (count === 1 ? ' item' : ' items') + ' in your cart'
            : '';

        list.replaceChildren(...items.map(createRow));

        const subtotal = items.reduce((s, i) => s + Number(i.price) * Number(i.quantity), 0);
        const shipping = hasItems ? SHIPPING_FEE : 0;
        document.getElementById('sumCount').textContent = String(count);
        document.getElementById('sumSubtotal').textContent = formatPrice(subtotal);
        document.getElementById('sumShipping').textContent = formatPrice(shipping);
        document.getElementById('sumTotal').textContent = formatPrice(subtotal + shipping);
        updateCheckoutLink();
    }

    // ---------------- events ----------------
    list.addEventListener('click', e => {
        const btn = e.target.closest('button[data-action]');
        if (!btn) return;
        const id = btn.closest('.cart-item').dataset.id;
        const action = btn.dataset.action;
        const items = loadCart();
        const item = items.find(i => String(i.id) === id);
        if (!item) return;

        let next = items;
        if (action === 'inc') item.quantity = Math.min(MAX_QTY, Number(item.quantity) + 1);
        if (action === 'dec') item.quantity = Math.max(1, Number(item.quantity) - 1);
        if (action === 'remove') next = items.filter(i => i !== item);

        saveCart(next);
        render();

        // keep keyboard focus on the same control after re-render
        const row = Array.from(list.children).find(li => li.dataset.id === id);
        const again = row && row.querySelector('[data-action="' + action + '"]:not(:disabled)');
        if (again) again.focus();
        else if (action === 'remove') (list.querySelector('.remove-btn') || document.querySelector('.cart-empty .btn') || document.body).focus();
    });

    document.getElementById('clearCart').addEventListener('click', () => {
        if (window.confirm('Remove all items from your cart?')) {
            saveCart([]);
            render();
        }
    });

    // Re-render when the cart/login changes in another tab or from the navbar
    window.addEventListener('storage', render);
    document.addEventListener('techzone:auth-changed', updateCheckoutLink);

    render();
})();
