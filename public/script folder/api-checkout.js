// ─────────────────────────────────────────────────────────────────────────────
// api-checkout.js — Frontend helpers for the checkout & order backend APIs
// ─────────────────────────────────────────────────────────────────────────────

function authHeaders() {
  const token = localStorage.getItem('authToken');
  const h = { 'Content-Type': 'application/json' };
  if (token) h['Authorization'] = `Bearer ${token}`;
  return h;
}

// Preview pricing (does not place order)
export async function calculateCheckout() {
  const res = await fetch('/api/checkout/calculate', {
    method: 'POST',
    headers: authHeaders(),
  });
  return res.json();
}

// Place order (COD default; pass paymentMethod + optional paymentId for online pay)
export async function placeOrder({ paymentMethod = 'cod', shippingAddress, paymentId } = {}) {
  const res = await fetch('/api/checkout/place-order', {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify({ paymentMethod, shippingAddress, paymentId }),
  });
  return res.json();
}

// Initiate payment (stub ready for Razorpay/Stripe)
export async function initiatePayment() {
  const res = await fetch('/api/checkout/initiate-payment', {
    method: 'POST',
    headers: authHeaders(),
  });
  return res.json();
}

// Get all orders for current user
export async function getOrders() {
  const res = await fetch('/api/orders', { headers: authHeaders() });
  return res.json();
}

// Get single order
export async function getOrder(orderId) {
  const res = await fetch(`/api/orders/${orderId}`, { headers: authHeaders() });
  return res.json();
}

// Cancel order
export async function cancelOrder(orderId) {
  const res = await fetch(`/api/orders/${orderId}/cancel`, {
    method: 'PUT',
    headers: authHeaders(),
  });
  return res.json();
}
