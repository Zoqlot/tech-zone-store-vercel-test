
// products.js — loaded ONLY on products.html
(function () {
    'use strict';

    const CATEGORIES = [
        { id: 'all', label: 'All products' },
        { id: 'gaming-pcs', label: 'Gaming PCs' },
        { id: 'laptops', label: 'Laptops' },
        { id: 'monitors', label: 'Monitors' },
        { id: 'components', label: 'Components' },
        { id: 'accessories', label: 'Accessories' }
    ];

    let PRODUCTS = [];

    window.TechZone = window.TechZone || {};
    window.TechZone.products = PRODUCTS;

    const svg = inner =>
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" ' +
        'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + inner + '</svg>';

    const ICONS = {
        'gaming-pcs': svg('<rect x="6" y="2" width="12" height="20" rx="2"/><circle cx="12" cy="8" r="2.5"/><path d="M9 15h6M9 18h6"/>'),
        laptops: svg('<rect x="4" y="5" width="16" height="11" rx="1.5"/><path d="M2 19h20"/>'),
        monitors: svg('<rect x="2" y="4" width="20" height="13" rx="2"/><path d="M8 21h8M12 17v4"/>'),
        components: svg('<rect x="5" y="5" width="14" height="14" rx="2"/><rect x="9" y="9" width="6" height="6"/><path d="M9 2v3M15 2v3M9 19v3M15 19v3M2 9h3M2 15h3M19 9h3M19 15h3"/>'),
        accessories: svg('<rect x="6" y="3" width="12" height="18" rx="6"/><path d="M12 7v4"/>')
    };

    const grid = document.getElementById('catalogGrid');
    const chipRow = document.getElementById('chipRow');
    const searchInput = document.getElementById('searchInput');
    const sortSelect = document.getElementById('sortSelect');
    const resultCount = document.getElementById('resultCount');
    const emptyState = document.getElementById('emptyState');
    const emptyClear = document.getElementById('emptyClear');

    if (!grid || !chipRow) return;

    const validCategory = id => CATEGORIES.some(c => c.id === id);
    const state = { category: 'all', query: '', sort: 'featured' };

    const urlCategory = new URLSearchParams(window.location.search).get('category');
    if (urlCategory && validCategory(urlCategory)) state.category = urlCategory;

    const priceFormat = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 });
    const formatPrice = value => priceFormat.format(value) + ' EGP';

    function el(tag, className, text) {
        const node = document.createElement(tag);
        if (className) node.className = className;
        if (text !== undefined) node.textContent = text;
        return node;
    }

    // Save the selected product before navigating to its details page.
    function saveProductId(productId) {
        try {
            sessionStorage.setItem('techzoneSelectedProductId', productId);
        } catch (err) {
            console.error('Could not save selected product:', err);
        }
    }

    function getVisibleProducts() {
        const q = state.query.trim().toLowerCase();

        let list = PRODUCTS.filter(p => {
            if (state.category !== 'all' && p.category !== state.category) return false;
            if (!q) return true;

            const haystack = [p.name, p.type, ...p.specs].join(' ').toLowerCase();
            return haystack.includes(q);
        });

        if (state.sort === 'price-asc') list = [...list].sort((a, b) => a.price - b.price);
        if (state.sort === 'price-desc') list = [...list].sort((a, b) => b.price - a.price);
        if (state.sort === 'name') list = [...list].sort((a, b) => a.name.localeCompare(b.name));

        return list;
    }

    function syncUrl() {
        try {
            const url = new URL(window.location.href);

            if (state.category === 'all') {
                url.searchParams.delete('category');
            } else {
                url.searchParams.set('category', state.category);
            }

            window.history.replaceState(null, '', url);
        } catch (err) {
            // Ignore URL update errors.
        }
    }

    function createCard(product) {
        const card = el('article', 'catalog-card');
        card.dataset.id = product.id;

        const detailsUrl = 'product.html?id=' + encodeURIComponent(product.id);

        const media = el('a', 'catalog-card-media');
        media.href = detailsUrl;
        media.setAttribute('aria-label', 'View details for ' + product.name);

        media.addEventListener('click', () => saveProductId(product.id));

        if (product.image) {
            const img = el('img');
            img.src = product.image;
            img.alt = product.name;
            img.loading = 'lazy';
            media.appendChild(img);
        } else {
            media.innerHTML = ICONS[product.category] || '';
        }

        const body = el('div', 'catalog-card-body');
        body.appendChild(el('span', 'catalog-card-type', product.type));

        const title = el('h3', 'catalog-card-name');
        const titleLink = el('a', 'catalog-card-link', product.name);

        titleLink.href = detailsUrl;
        titleLink.addEventListener('click', () => saveProductId(product.id));

        title.appendChild(titleLink);
        body.appendChild(title);

        const specs = el('ul', 'catalog-card-specs');
        product.specs.forEach(s => specs.appendChild(el('li', null, s)));
        body.appendChild(specs);

        const detailsLink = el('a', 'details-link', 'View details \u2192');
        detailsLink.href = detailsUrl;
        detailsLink.addEventListener('click', () => saveProductId(product.id));

        body.appendChild(detailsLink);

        const footer = el('div', 'catalog-card-footer');
        footer.appendChild(el('span', 'catalog-card-price', formatPrice(product.price)));

        const addBtn = el('button', 'add-btn', 'Add to cart');
        addBtn.type = 'button';
        addBtn.dataset.id = product.id;
        addBtn.setAttribute('aria-label', 'Add ' + product.name + ' to cart');

        footer.appendChild(addBtn);
        body.appendChild(footer);

        card.append(media, body);

        return card;
    }

    function renderChips() {
        chipRow.replaceChildren();

        CATEGORIES.forEach(cat => {
            const chip = el('button', 'chip', cat.label);
            chip.type = 'button';
            chip.dataset.category = cat.id;
            chip.setAttribute('aria-pressed', String(cat.id === state.category));
            chipRow.appendChild(chip);
        });
    }

    function renderGrid() {
        const list = getVisibleProducts();

        grid.replaceChildren(...list.map(createCard));

        let summary = list.length + (list.length === 1 ? ' product' : ' products');

        if (state.category !== 'all') {
            summary += ' in ' + CATEGORIES.find(c => c.id === state.category).label;
        }

        if (state.query.trim()) {
            summary += ' matching “' + state.query.trim() + '”';
        }

        resultCount.textContent = summary;
        emptyState.hidden = list.length > 0;
        grid.hidden = list.length === 0;
    }

    function resetFilters() {
        state.category = 'all';
        state.query = '';
        state.sort = 'featured';

        searchInput.value = '';
        sortSelect.value = 'featured';

        renderChips();
        renderGrid();
        syncUrl();
    }

    chipRow.addEventListener('click', e => {
        const chip = e.target.closest('.chip');
        if (!chip) return;

        state.category = chip.dataset.category;

        renderChips();
        renderGrid();
        syncUrl();
    });

    searchInput.addEventListener('input', () => {
        state.query = searchInput.value;
        renderGrid();
    });

    sortSelect.addEventListener('change', () => {
        state.sort = sortSelect.value;
        renderGrid();
    });

    emptyClear.addEventListener('click', resetFilters);

    grid.addEventListener('click', e => {
        const btn = e.target.closest('.add-btn');
        if (!btn) return;

        const product = PRODUCTS.find(p => p.id === btn.dataset.id);
        if (!product) return;

        document.dispatchEvent(new CustomEvent('techzone:add-to-cart', {
            detail: { product: product, quantity: 1 }
        }));

        btn.textContent = 'Added';
        btn.classList.add('is-added');

        setTimeout(() => {
            btn.textContent = 'Add to cart';
            btn.classList.remove('is-added');
        }, 1400);
    });

    async function loadProducts() {
        try {
            const response = await fetch(window.TechZone.API_BASE + '/products');

            if (!response.ok) {
                throw new Error('Could not load products');
            }

            PRODUCTS = await response.json();
            window.TechZone.products = PRODUCTS;

            renderGrid();

        } catch (error) {
            console.error('Products loading error:', error);
            resultCount.textContent = 'Could not load products. Make sure the backend server is running.';
            emptyState.hidden = true;
            grid.hidden = true;
        }
    }

    renderChips();
    loadProducts();

})();
