# Invoice Generation Flow

**Live demo:** https://sahithkasam.github.io/Invoice-generation/

Admin panel for generating invoices from orders — built with React + Vite,
plain CSS (no Tailwind/MUI per the task requirements).

Covers all three parts of the brief:
- Orders list with responsive table/card layout
- Generate Invoice modal (template picker, payment method, notes, live preview)
- Invoice preview page at `/invoice/:id`

No API was provided with the assignment, so I put together a small local
mock server that returns realistic order/invoice data in the shapes the
task describes. Everything on the frontend goes through one file
(`src/api.js`), so pointing this at a real backend later is just a matter
of changing the base URL there.

The live demo has no backend behind it at all — `src/api.js` falls back to
bundled mock data (`src/mockData.js`) whenever the real API isn't
reachable, so the deployed link works standalone. Run it locally with
`server/mock_api.py` running to see it talk to an actual HTTP server
instead.

## Running it

You need two things running at the same time.

**Mock API** — orders, templates, invoice create/fetch

```
python server/mock_api.py
```

Runs on http://localhost:4000

**Frontend**

```
npm install
npm run dev
```

Opens on http://localhost:5500

## Swapping in a real backend

Change `API_BASE` in `src/api.js` and remove `server/mock_api.py`. As long
as the real API returns the same shapes, nothing else needs to change:

- `GET /orders` -> `[{ id, customer, total, paymentStatus }]`
- `GET /invoice/templates` -> `[{ id, name, description, accent, font }]`
- `POST /invoice` -> body `{ orderId, date, paymentMethod, templateId, notes }`, returns the created invoice
- `GET /invoice/:id` -> `{ id, orderId, date, paymentMethod, notes, store, customer, items, subtotal, tax, total, template }`

## Where things are

- `src/pages/OrdersPage.jsx` — orders list, switches to cards under 720px
- `src/components/GenerateInvoiceModal.jsx` — the invoice modal
- `src/pages/InvoicePage.jsx` — invoice preview, route `/invoice/:id`
- `src/components/ToastContext.jsx` — success/error toasts
- `src/api.js` — all the fetch calls live here
- `src/index.css` — styling, one file, mobile breakpoint at 720px

## Build

```
npm run build
```

Outputs to `dist/`.
