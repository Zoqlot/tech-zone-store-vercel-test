
// product.js — loaded ONLY on product.html
(function () {
    'use strict';

    const API = window.TechZone.API_BASE;

    const CATEGORY_LABELS = {
        'gaming-pcs': 'Gaming PCs',
        laptops: 'Laptops',
        monitors: 'Monitors',
        components: 'Components',
        accessories: 'Accessories'
    };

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

    const $ = id => document.getElementById(id);

    const status = $('detailStatus');
    const card = $('detailCard');
    const errorBox = $('detailError');

    if (!card) return;

    const priceFormat = new Intl.NumberFormat('en-US', {
        maximumFractionDigits: 0
    });

    const formatPrice = value => priceFormat.format(value) + ' EGP';

    function el(tag, className, text) {
        const node = document.createElement(tag);

        if (className) node.className = className;
        if (text !== undefined) node.textContent = text;

        return node;
    }

    function showError(title, text) {
        status.hidden = true;
        card.hidden = true;

        $('errorTitle').textContent = title;
        $('errorText').textContent = text;

        errorBox.hidden = false;
        document.title = title + ' | Tech Zone';
    }

    function renderProduct(product) {
        document.title = product.name + ' | Tech Zone';

        $('crumbName').textContent = product.name;
        $('detailType').textContent = product.type;
        $('detailName').textContent = product.name;

        $('detailCategory').textContent =
            'Category: ' + (CATEGORY_LABELS[product.category] || product.category);

        $('detailPrice').textContent = formatPrice(product.price);
        $('detailId').textContent = product.id;

        const media = $('detailMedia');
        media.replaceChildren();

        if (product.image) {
            const img = el('img');
            img.src = product.image;
            img.alt = product.name;
            media.appendChild(img);
        } else {
            media.innerHTML = ICONS[product.category] || '';
        }

        $('detailSpecs').replaceChildren(
            ...product.specs.map(s => el('li', null, s))
        );

        status.hidden = true;
        errorBox.hidden = true;
        card.hidden = false;

        const addBtn = $('addToCart');
        const qtyInput = $('qtyInput');

        addBtn.onclick = () => {
            let quantity = parseInt(qtyInput.value, 10);

            if (!Number.isInteger(quantity) || quantity < 1) {
                quantity = 1;
            }

            if (quantity > 20) {
                quantity = 20;
            }

            qtyInput.value = quantity;

            document.dispatchEvent(new CustomEvent('techzone:add-to-cart', {
                detail: {
                    product: product,
                    quantity: quantity
                }
            }));

            addBtn.textContent = 'Added ✓';

            setTimeout(() => {
                addBtn.textContent = 'Add to cart';
            }, 1400);
        };
    }

    async function loadRelated(product) {
        try {
            const res = await fetch(
                API + '/products?category=' + encodeURIComponent(product.category)
            );

            if (!res.ok) return;

            const others = (await res.json())
                .filter(p => p.id !== product.id)
                .slice(0, 3);

            if (!others.length) return;

            const grid = $('relatedGrid');

            grid.replaceChildren(...others.map(p => {
                const url = 'product.html?id=' + encodeURIComponent(p.id);

                const item = el('article', 'catalog-card');

                const media = el('a', 'catalog-card-media');
                media.href = url;
                media.setAttribute('aria-label', 'View details for ' + p.name);

                media.addEventListener('click', () => {
                    try {
                        sessionStorage.setItem('techzoneSelectedProductId', p.id);
                    } catch (err) {
                        console.error(err);
                    }
                });

                if (p.image) {
                    const img = el('img');
                    img.src = p.image;
                    img.alt = p.name;
                    img.loading = 'lazy';
                    media.appendChild(img);
                } else {
                    media.innerHTML = ICONS[p.category] || '';
                }

                const body = el('div', 'catalog-card-body');

                body.appendChild(el('span', 'catalog-card-type', p.type));

                const h3 = el('h3', 'catalog-card-name');
                const a = el('a', 'catalog-card-link', p.name);

                a.href = url;

                a.addEventListener('click', () => {
                    try {
                        sessionStorage.setItem('techzoneSelectedProductId', p.id);
                    } catch (err) {
                        console.error(err);
                    }
                });

                h3.appendChild(a);
                body.appendChild(h3);

                const footer = el('div', 'catalog-card-footer');
                footer.appendChild(
                    el('span', 'catalog-card-price', formatPrice(p.price))
                );

                body.append(footer);
                item.append(media, body);

                return item;
            }));

            $('relatedSection').hidden = false;

        } catch (err) {
            console.error('Related products error:', err);
        }
    }

    async function init() {
        // First try the product ID in the URL.
        const params = new URLSearchParams(window.location.search);

        let id = params.get('id');

        // If the URL rewrite removed the query string, recover the ID.
        if (!id) {
            try {
                id = sessionStorage.getItem('techzoneSelectedProductId');
            } catch (err) {
                console.error('Could not read selected product:', err);
            }
        }

        // Remove the stored ID after retrieving it.
        try {
            sessionStorage.removeItem('techzoneSelectedProductId');
        } catch (err) {
            console.error(err);
        }

        if (!id || !id.trim()) {
            showError(
                'No product selected',
                'Open a product from the Products page to see its details.'
            );
            return;
        }

        try {
            const res = await fetch(
                API + '/products/' + encodeURIComponent(id.trim())
            );

            if (res.status === 404) {
                showError(
                    'Product not found',
                    'We could not find a product with the id "' + id + '". It may have been removed.'
                );
                return;
            }

            if (res.status === 400) {
                const data = await res.json().catch(() => ({}));

                showError(
                    'Invalid request',
                    data.message || 'That product id is not valid.'
                );
                return;
            }

            if (!res.ok) {
                throw new Error('Server error: ' + res.status);
            }

            const product = await res.json();

            renderProduct(product);
            loadRelated(product);

        } catch (err) {
            console.error('Product loading error:', err);

            showError(
                'Could not load the product',
                'Make sure the backend server is running, then refresh the page.'
            );
        }
    }

    init();

})();
