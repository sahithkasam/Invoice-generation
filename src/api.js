// point this at the real backend whenever it's ready, nothing else in the app has to change
const API_BASE = 'http://localhost:4000/api';

async function request(path, options) {
  let res;
  try {
    res = await fetch(API_BASE + path, options);
  } catch (err) {
    throw new Error('Could not reach the server. Is it running?');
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

export function getOrders() {
  return request('/orders');
}

export function getTemplates() {
  return request('/invoice/templates');
}

export function createInvoice(payload) {
  return request('/invoice', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
}

export function getInvoice(id) {
  return request('/invoice/' + encodeURIComponent(id));
}
