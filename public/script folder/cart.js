// ─────────────────────────────────────────────────────────────────────────────
// cart.js — localStorage cart (existing logic preserved) + MongoDB sync layer
// All original exports remain fully intact and unchanged in behaviour.
// ─────────────────────────────────────────────────────────────────────────────

export let cartElement = JSON.parse(localStorage.getItem('cartElement'));
if (!cartElement) {
  cartElement = [];
}

function saveToStorage() {
  localStorage.setItem('cartElement', JSON.stringify(cartElement));
}

// ── Auth helpers ─────────────────────────────────────────────────────────────

export function getAuthToken() {
  return localStorage.getItem('authToken');
}

export function isLoggedIn() {
  return !!getAuthToken();
}

function authHeaders() {
  const token = getAuthToken();
  return token
    ? { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }
    : { 'Content-Type': 'application/json' };
}

// ── Backend sync helpers (fire-and-forget, never break UI) ───────────────────

async function syncAddToBackend(productId, quantity) {
  if (!isLoggedIn()) return;
  try {
    // Fetch product details from the external API so we can store full data in MongoDB
    const res = await fetch('https://amazon-product-api-1.onrender.com/product/api');
    const products = await res.json();
    const product = products.find((p) => p.id === productId);
    if (!product) return;

    await fetch('/api/cart/add', {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify({
        productId,
        name: product.name,
        image: product.image,
        priceCents: product.priceCents,
        quantity,
      }),
    });
  } catch (_) {
    // Silent — localStorage cart still works
  }
}

async function syncRemoveFromBackend(productId) {
  if (!isLoggedIn()) return;
  try {
    await fetch(`/api/cart/remove/${productId}`, {
      method: 'DELETE',
      headers: authHeaders(),
    });
  } catch (_) {}
}

// Sync entire localStorage cart to MongoDB (call after login)
export async function syncCartToBackend() {
  if (!isLoggedIn() || cartElement.length === 0) return;
  try {
    const res = await fetch('https://amazon-product-api-1.onrender.com/product/api');
    const products = await res.json();

    const items = cartElement
      .map((item) => {
        const product = products.find((p) => p.id === item.productId);
        if (!product) return null;
        return {
          productId: item.productId,
          name: product.name,
          image: product.image,
          priceCents: product.priceCents,
          quantity: item.quantity,
        };
      })
      .filter(Boolean);

    await fetch('/api/cart/sync', {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify({ items }),
    });
  } catch (_) {}
}

// ── Original exports (unchanged behaviour) ───────────────────────────────────

export function addToCart(productId, SelectedQu) {
  let itemFound = false;
  for (let i = 0; i < cartElement.length; i++) {
    if (cartElement[i].productId === productId) {
      cartElement[i].quantity += SelectedQu;
      itemFound = true;
      break;
    }
  }
  if (!itemFound) {
    cartElement.push({ productId, quantity: SelectedQu });
  }
  saveToStorage();
  syncAddToBackend(productId, SelectedQu); // non-blocking backend sync
}

export function removeFromCart(productId) {
  let newCart = [];
  cartElement.forEach((item) => {
    if (item.productId !== productId) {
      newCart.push(item);
    }
  });
  cartElement = newCart;
  saveToStorage();
  syncRemoveFromBackend(productId); // non-blocking backend sync
}

export function ItemCount() {
  let CartConstantQuantity = 0;
  for (let k = 0; k < cartElement.length; k++) {
    CartConstantQuantity += 1;
  }
  document.querySelector('.items-count').innerHTML = ` (${CartConstantQuantity} items)`;
  document.querySelector('.js-items-1').textContent = `Items(${CartConstantQuantity})`;
  return CartConstantQuantity;
  saveToStorage();
}

export function updateCartQuantity() {
  let cartQuantity = 0;
  for (let i = 0; i < cartElement.length; i++) {
    cartQuantity = cartElement[i].quantity + cartQuantity;
  }
  document.querySelector('.cart-notification').textContent = cartQuantity;
  return cartQuantity;
}
