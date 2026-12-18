// manage.js — loaded ONLY on manage.html
// Full CRUD on the products collection:
//   GET    /api/products[?category=]   list
//   POST   /api/products               add
//   PUT    /api/products/:id           edit  (id never changes)
//   DELETE /api/products/:id           delete
(function () {
    'use strict';

    const API = window.TechZone.API_BASE + '/products';
    const CATEGORY_LABELS = {
        'gaming-pcs': 'Gaming PCs',
        laptops: 'Laptops',
        monitors: 'Monitors',
        components: 'Components',
        accessories: 'Accessories'
    };
    const ID_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/;

    const $ = id => document.getElementById(id);
    const form = $('productForm');
    if (!form) return;

    // Demo-only front-end check: require the administrator session.
    const session = window.TechZone && window.TechZone.auth && window.TechZone.auth.getSession();
    if (!session || session.role !== 'admin') {
        window.location.replace('login.html?admin=1&next=manage.html');
        return;
    }

    const panel = form.closest('.manage-panel');
    const formTitle = $('formTitle');
    const submitBtn = $('submitBtn');
    const cancelBtn = $('cancelBtn');
    const formMsg = $('formMsg');
    const idHint = $('fIdHint');
    const filterCategory = $('filterCategory');
    const listStatus = $('listStatus');
    const listCount = $('listCount');
    const tableWrap = $('tableWrap');
    const tbody = $('manageBody');
    const toast = $('toast');

    const priceFormat = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 });
    let editingId = null;     // null = "add" mode, otherwise the id being edited
    let products = [];
    let toastTimer = null;

    // ---------------- helpers ----------------
    function el(tag, className, text) {
        const node = document.createElement(tag);
        if (className) node.className = className;
        if (text !== undefined) node.textContent = text;
        return node;
    }

    function showToast(message, isError) {
        toast.textContent = message;
        toast.classList.toggle('is-error', Boolean(isError));
        toast.hidden = false;
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => { toast.hidden = true; }, 3200);
    }

    function setFormMsg(text, kind) {
        formMsg.textContent = text || '';
        formMsg.className = 'form-msg' + (kind ? ' is-' + kind : '');
    }

    // Sends a request and returns parsed JSON; throws Error(message) with the
    // server's own message for 400 / 404 so the user sees a clear reason.
    async function api(url, options) {
        let res;
        try {
            res = await fetch(url, options);
        } catch (err) {
            throw new Error('Cannot reach the server. Make sure the backend is running.');
        }
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.message || ('Request failed (' + res.status + ')'));
        return data;
    }

    // ---------------- list ----------------
    function renderList() {
        tbody.replaceChildren(...products.map(p => {
            const tr = el('tr');
            if (p.id === editingId) tr.classList.add('is-editing');

            const nameCell = el('td');
            const link = el('a', 'p-name', p.name);
            link.href = 'product.html?id=' + encodeURIComponent(p.id);
            nameCell.append(link, el('span', 'p-id', p.id));

            const catCell = el('td', null, CATEGORY_LABELS[p.category] || p.category);
            const priceCell = el('td', 'num', priceFormat.format(p.price) + ' EGP');

            const actions = el('td');
            const wrap = el('div', 'row-actions');

            const editBtn = el('button', 'row-btn', 'Edit');
            editBtn.type = 'button';
            editBtn.dataset.action = 'edit';
            editBtn.dataset.id = p.id;
            editBtn.setAttribute('aria-label', 'Edit ' + p.name);

            const delBtn = el('button', 'row-btn danger', 'Delete');
            delBtn.type = 'button';
            delBtn.dataset.action = 'delete';
            delBtn.dataset.id = p.id;
            delBtn.setAttribute('aria-label', 'Delete ' + p.name);

            wrap.append(editBtn, delBtn);
            actions.appendChild(wrap);
            tr.append(nameCell, catCell, priceCell, actions);
            return tr;
        }));

        listCount.textContent = products.length + (products.length === 1 ? ' product' : ' products');
        tableWrap.hidden = products.length === 0;
        if (products.length === 0) {
            listStatus.hidden = false;
            listStatus.classList.remove('is-error');
            listStatus.textContent = 'No products in this category yet. Use the form to add one.';
        } else {
            listStatus.hidden = true;
        }
    }

    async function loadProducts() {
        const category = filterCategory.value;
        const url = category ? API + '?category=' + encodeURIComponent(category) : API;
        try {
            products = await api(url);
            renderList();
        } catch (err) {
            products = [];
            tableWrap.hidden = true;
            listCount.textContent = '';
            listStatus.hidden = false;
            listStatus.classList.add('is-error');
            listStatus.textContent = err.message;
        }
    }

    // ---------------- form ----------------
    function clearErrors() {
        form.querySelectorAll('.field.has-error').forEach(f => f.classList.remove('has-error'));
    }

    function markError(input) {
        input.closest('.field').classList.add('has-error');
    }

    function readForm() {
        const specs = form.elements.specs.value
            .split('\n').map(s => s.trim()).filter(Boolean);
        return {
            id: form.elements.id.value.trim(),
            name: form.elements.name.value.trim(),
            category: form.elements.category.value,
            type: form.elements.type.value.trim(),
            priceRaw: form.elements.price.value.trim(),
            specs: specs
        };
    }

    // Mirrors the server rules so most mistakes are caught before sending.
    function validate(values) {
        clearErrors();
        const problems = [];
        const check = (bad, input, text) => { if (bad) { markError(input); problems.push(text); } };

        if (!editingId) {
            check(!values.id, form.elements.id, 'ID is required.');
            check(values.id && !ID_PATTERN.test(values.id), form.elements.id,
                'ID must use lowercase letters, numbers and dashes only (e.g. legion-5).');
        }
        check(!values.name, form.elements.name, 'Name is required.');
        check(!values.category, form.elements.category, 'Choose a category.');
        check(!values.type, form.elements.type, 'Type is required.');
        const price = Number(values.priceRaw);
        check(values.priceRaw === '' || !Number.isFinite(price) || price < 0,
            form.elements.price, 'Price must be a number, 0 or more.');
        check(values.specs.length === 0, form.elements.specs, 'Add at least one spec.');

        return problems;
    }

    function enterEditMode(product) {
        editingId = product.id;
        form.elements.id.value = product.id;
        form.elements.id.readOnly = true;
        form.elements.name.value = product.name;
        form.elements.category.value = product.category;
        form.elements.type.value = product.type;
        form.elements.price.value = product.price;
        form.elements.specs.value = product.specs.join('\n');
        idHint.textContent = 'The ID cannot be changed.';
        formTitle.textContent = 'Edit product';
        submitBtn.textContent = 'Save changes';
        cancelBtn.hidden = false;
        panel.classList.add('is-editing');
        clearErrors();
        setFormMsg('');
        renderList();
        form.elements.name.focus();
        if (window.matchMedia('(max-width: 900px)').matches) panel.scrollIntoView({ behavior: 'smooth' });
    }

    function enterAddMode() {
        editingId = null;
        form.reset();
        form.elements.id.readOnly = false;
        idHint.textContent = 'Lowercase letters and dashes. It cannot be changed later.';
        formTitle.textContent = 'Add a product';
        submitBtn.textContent = 'Add product';
        cancelBtn.hidden = true;
        panel.classList.remove('is-editing');
        clearErrors();
        renderList();
    }

    form.addEventListener('submit', async e => {
        e.preventDefault();
        setFormMsg('');
        const values = readForm();
        const problems = validate(values);
        if (problems.length) {
            setFormMsg(problems[0], 'error');
            return;
        }

        const body = {
            name: values.name,
            category: values.category,
            type: values.type,
            price: Number(values.priceRaw),
            specs: values.specs
        };
        const adding = !editingId;
        if (adding) body.id = values.id;

        submitBtn.disabled = true;
        try {
            await api(adding ? API : API + '/' + encodeURIComponent(editingId), {
                method: adding ? 'POST' : 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(body)
            });
            showToast(adding ? 'Product added.' : 'Changes saved.');
            enterAddMode();
            await loadProducts();
        } catch (err) {
            setFormMsg(err.message, 'error');
        } finally {
            submitBtn.disabled = false;
        }
    });

    cancelBtn.addEventListener('click', () => { enterAddMode(); setFormMsg(''); });

    // ---------------- table actions (edit / delete) ----------------
    // Delete uses a two-step button ("Delete" -> "Sure?") instead of alert().
    let confirmTimer = null;
    function resetConfirm(btn) {
        btn.classList.remove('confirming');
        btn.textContent = 'Delete';
    }

    tbody.addEventListener('click', async e => {
        const btn = e.target.closest('button[data-action]');
        if (!btn) return;
        const id = btn.dataset.id;

        if (btn.dataset.action === 'edit') {
            const product = products.find(p => p.id === id);
            if (product) enterEditMode(product);
            return;
        }

        // delete
        if (!btn.classList.contains('confirming')) {
            tbody.querySelectorAll('.row-btn.confirming').forEach(resetConfirm);
            btn.classList.add('confirming');
            btn.textContent = 'Sure?';
            clearTimeout(confirmTimer);
            confirmTimer = setTimeout(() => resetConfirm(btn), 3500);
            return;
        }

        clearTimeout(confirmTimer);
        btn.disabled = true;
        try {
            await api(API + '/' + encodeURIComponent(id), { method: 'DELETE' });
            showToast('Product deleted.');
            if (id === editingId) enterAddMode();
            await loadProducts();
        } catch (err) {
            btn.disabled = false;
            resetConfirm(btn);
            showToast(err.message, true);
            // a 404 means someone else already removed it: refresh the list
            if (/not found/i.test(err.message)) loadProducts();
        }
    });

    filterCategory.addEventListener('change', loadProducts);

    loadProducts();
})();
