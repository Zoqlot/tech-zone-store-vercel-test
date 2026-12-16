'use strict';

/* ============================================================
   TECH ZONE — Checkout page logic
   ============================================================ */

const CONFIG = {
  currency: 'EGP',
  locale: 'en-US',
  shippingFee: 100,
  cartStorageKey: 'techzoneCart',
  placeholderImage: 'pics/tech_zone.png'
};



function getCartItems() {
  try {
    const raw = localStorage.getItem(CONFIG.cartStorageKey);
    if (raw) {
      const items = JSON.parse(raw);
      if (Array.isArray(items) && items.length > 0 && items.every(isValidItem)) {
        return items;
      }
    }
  } catch (error) {
    console.warn('Could not read the cart', error);
  }
  return [];
}

function isValidItem(item) {
  return item && typeof item.name === 'string' &&
    Number(item.price) >= 0 && Number(item.quantity) >= 1;
}

const currencyFormatter = new Intl.NumberFormat(CONFIG.locale, {
  style: 'currency',
  currency: CONFIG.currency,
  maximumFractionDigits: 2
});

function formatPrice(value) {
  return currencyFormatter.format(value);
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = String(text);
  return div.innerHTML;
}

function calculateTotals(items) {
  const subtotal = items.reduce((sum, item) => sum + Number(item.price) * Number(item.quantity), 0);
  const shipping = items.length > 0 ? CONFIG.shippingFee : 0;
  return { subtotal, shipping, total: subtotal + shipping };
}

const form = document.getElementById('checkout-form');
const summaryItemsEl = document.getElementById('summary-items');
const paymentNote = document.getElementById('payment-note');
const modal = document.getElementById('success-modal');

let cartItems = [];
let totals = { subtotal: 0, shipping: 0, total: 0 };

function renderOrderSummary() {
  cartItems = getCartItems();
  totals = calculateTotals(cartItems);

  summaryItemsEl.innerHTML = cartItems.map((item) => {
    const lineTotal = Number(item.price) * Number(item.quantity);
    return `
      <li class="summary-item">
        <img src="${escapeHtml(item.image || CONFIG.placeholderImage)}" alt="${escapeHtml(item.name)}">
        <div>
          <p class="item-name">${escapeHtml(item.name)}</p>
          <p class="item-meta">${formatPrice(Number(item.price))} &times; ${Number(item.quantity)}</p>
        </div>
        <p class="item-total">${formatPrice(lineTotal)}</p>
      </li>`;
  }).join('');
  if (cartItems.length === 0) {
  summaryItemsEl.innerHTML = '<li class="summary-item">Your cart is empty.</li>';
  }

  summaryItemsEl.querySelectorAll('img').forEach((img) => {
    img.addEventListener('error', () => {
      img.src = CONFIG.placeholderImage;
    }, { once: true });
  });

  document.getElementById('summary-subtotal').textContent = formatPrice(totals.subtotal);
  document.getElementById('summary-shipping').textContent = formatPrice(totals.shipping);
  document.getElementById('summary-total').textContent = formatPrice(totals.total);
}

const PAYMENT_NOTES = {
  cod: 'You will pay the total amount in cash when the order is delivered.',
  card: 'Demo mode: no card details are collected and no payment is processed.'
};

function updatePaymentNote() {
  const selected = form.querySelector('input[name="paymentMethod"]:checked').value;
  paymentNote.textContent = PAYMENT_NOTES[selected];
}

const VALIDATORS = {
  fullName: (value) => {
    if (!value) return 'Please enter your full name.';
    if (value.length < 3) return 'Name must be at least 3 characters.';
    if (!/^[\p{L}\s.'-]+$/u.test(value)) return 'Name can only contain letters and spaces.';
    return '';
  },
  email: (value) => {
    if (!value) return 'Please enter your email address.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) return 'Please enter a valid email address.';
    return '';
  },
  phone: (value) => {
    if (!value) return 'Please enter your phone number.';
    const digits = value.replace(/[\s-]/g, '');
    if (!/^\+?\d{10,15}$/.test(digits)) return 'Enter a valid phone number (10 to 15 digits).';
    return '';
  },
  country: (value) => (value ? '' : 'Please select your country.'),
  city: (value) => {
    if (!value) return 'Please enter your city.';
    if (value.length < 2) return 'City name is too short.';
    return '';
  },
  address: (value) => {
    if (!value) return 'Please enter your full address.';
    if (value.length < 10) return 'Please enter a more detailed address (at least 10 characters).';
    return '';
  },
  postalCode: (value) => {
    if (value && !/^[A-Za-z0-9 -]{3,10}$/.test(value)) return 'Enter a valid postal code (3 to 10 characters).';
    return '';
  }
};

function setFieldError(name, message) {
  const field = form.elements[name];
  const errorEl = document.getElementById(`${name}-error`);
  errorEl.textContent = message;
  field.classList.toggle('is-invalid', Boolean(message));
  field.setAttribute('aria-invalid', message ? 'true' : 'false');
}

function validateField(name) {
  const value = form.elements[name].value.trim();
  const message = VALIDATORS[name](value);
  setFieldError(name, message);
  return message === '';
}

function validateForm() {
  let firstInvalid = null;
  Object.keys(VALIDATORS).forEach((name) => {
    if (!validateField(name) && !firstInvalid) {
      firstInvalid = form.elements[name];
    }
  });
  if (firstInvalid) firstInvalid.focus();
  return firstInvalid === null;
}

function showSuccess(order) {
  document.getElementById('success-name').textContent = order.customerName;
  document.getElementById('success-order-id').textContent = order._id;
  document.getElementById('success-total').textContent = formatPrice(order.total);
  modal.hidden = false;
  document.getElementById('success-close').focus();
}

function closeSuccess() {
  modal.hidden = true;
  form.reset();
  updatePaymentNote();
}
async function handleSubmit(event) {
  event.preventDefault();
  if (!validateForm()) return;

  if (cartItems.length === 0) {
    alert('Your cart is empty.');
    return;
  }

  const selectedPayment = form.querySelector('input[name="paymentMethod"]:checked').value;
  const order = {
    customerName: form.elements.fullName.value.trim(),
    email: form.elements.email.value.trim(),
    phone: form.elements.phone.value.trim(),
    country: form.elements.country.value,
    city: form.elements.city.value.trim(),
    fullAddress: form.elements.address.value.trim(),
    postalCode: form.elements.postalCode.value.trim(),
    paymentMethod: selectedPayment === 'cod' ? 'cash' : 'card',
    items: cartItems.map((item) => ({
      productId: item.id,
      quantity: Number(item.quantity)
    }))
  };

  const button = document.getElementById('place-order-btn');
  button.disabled = true;

  try {
    const response = await fetch(window.TechZone.API_BASE + '/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(order)
    });
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Could not place the order.');
    }

    localStorage.removeItem(CONFIG.cartStorageKey);
    showSuccess(data);
    renderOrderSummary();
  } catch (error) {
    alert(error.message || 'Could not place the order. Make sure the backend server is running.');
  } finally {
    button.disabled = false;
  }
}

function initNavigation() {
  const toggle = document.getElementById('nav-toggle');
  const nav = document.getElementById('main-nav');
  toggle.addEventListener('click', () => {
    const isOpen = nav.classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(isOpen));
  });
  document.getElementById('current-year').textContent = new Date().getFullYear();
}

const THEME_KEY = 'techzone-theme';
function initTheme() {
  const root = document.documentElement;
  document.getElementById('theme-toggle').addEventListener('click', () => {
    root.classList.add('theme-anim');
    const next = root.dataset.theme === 'light' ? 'dark' : 'light';
    root.dataset.theme = next;
    try { localStorage.setItem(THEME_KEY, next); } catch (error) { /* storage unavailable */ }
    setTimeout(() => root.classList.remove('theme-anim'), 350);
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initNavigation();
  initTheme();
  renderOrderSummary();
  updatePaymentNote();

  form.addEventListener('submit', handleSubmit);
  form.querySelectorAll('input[name="paymentMethod"]').forEach((radio) => {
    radio.addEventListener('change', updatePaymentNote);
  });

  Object.keys(VALIDATORS).forEach((name) => {
    const field = form.elements[name];
    field.addEventListener('blur', () => validateField(name));
    field.addEventListener('input', () => {
      if (field.classList.contains('is-invalid')) validateField(name);
    });
  });

  document.getElementById('success-close').addEventListener('click', closeSuccess);
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !modal.hidden) closeSuccess();
  });
});