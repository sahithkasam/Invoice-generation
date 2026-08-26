import { mockGetOrders, mockGetTemplates, mockCreateInvoice, mockGetInvoice } from './mockData.js';

// point this at the real backend whenever it's ready, nothing else in the app has to change
const API_BASE = 'http://localhost:4000/api';

class NetworkError extends Error {}

async function request(path, options) {
  let res;
  try {
    res = await fetch(API_BASE + path, options);
  } catch (err) {
    throw new NetworkError('Could not reach the server. Is it running?');
  }

  let data = null;
  const text = await res.text();
  if (text) {
    try {
      data = JSON.parse(text);
    } catch (err) {
      // non-json response, ignore
    }
  }

  if (!res.ok) {
    const message = (data && data.error) || `Request failed (${res.status})`;
    throw new Error(message);
  }

  return data;
}

// when there's no backend running (e.g. the deployed demo), fall back to
// bundled mock data instead of just erroring out - a real 400/500 from an
// actual backend still surfaces normally
async function withFallback(call, fallback) {
  try {
    return await call();
  } catch (err) {
    if (err instanceof NetworkError) return fallback();
    throw err;
  }
}

export function getOrders() {
  return withFallback(() => request('/orders'), mockGetOrders);
}

export function getTemplates() {
  return withFallback(() => request('/invoice/templates'), mockGetTemplates);
}

export function createInvoice(payload) {
  return withFallback(
    () => request('/invoice', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }),
    () => mockCreateInvoice(payload)
  );
}

export function getInvoice(id) {
  return withFallback(
    () => request('/invoice/' + encodeURIComponent(id)),
    () => mockGetInvoice(id)
  );
}
