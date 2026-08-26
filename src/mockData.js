// Same fixture data as server/mock_api.py, ported to JS so the app still
// works when there's no backend to talk to (e.g. the deployed demo link).

const STORE = {
  name: 'Northbridge Retail Co.',
  address: '4th Floor, Orbit Business Park, Pune, MH 411001',
  gstin: '27ABCDE1234F1Z5',
  email: 'billing@northbridgeretail.in',
  phone: '+91 20 4567 8899',
};

const TEMPLATES = [
  {
    id: 'classic',
    name: 'Classic',
    description: 'Traditional layout, bold header, simple table.',
    accent: '#2f5d50',
    font: "Georgia, 'Times New Roman', serif",
  },
  {
    id: 'modern',
    name: 'Modern Slate',
    description: 'Dark header bar with a clean two-column grid.',
    accent: '#1f2933',
    font: "'Segoe UI', Helvetica, Arial, sans-serif",
  },
  {
    id: 'minimal',
    name: 'Minimal Mono',
    description: 'Monospace, single accent rule, lots of whitespace.',
    accent: '#8a5a44',
    font: "'Courier New', Courier, monospace",
  },
];

const ORDERS = [
  {
    id: 'ORD-1001',
    customer: {
      name: 'Ritika Sharma',
      email: 'ritika.sharma@example.com',
      phone: '+91 98200 11223',
      address: '12, Palm Residency, Andheri West, Mumbai, MH 400058',
    },
    paymentStatus: 'Paid',
    items: [
      { name: 'Wireless Mouse', qty: 2, price: 799 },
      { name: 'Mechanical Keyboard', qty: 1, price: 3001 },
    ],
  },
  {
    id: 'ORD-1002',
    customer: {
      name: 'Arjun Mehta',
      email: 'arjun.mehta@example.com',
      phone: '+91 90112 44556',
      address: '203 Lakeview Apartments, Whitefield, Bengaluru, KA 560066',
    },
    paymentStatus: 'Pending',
    items: [{ name: 'Office Chair', qty: 1, price: 6499 }],
  },
  {
    id: 'ORD-1003',
    customer: {
      name: 'Sneha Iyer',
      email: 'sneha.iyer@example.com',
      phone: '+91 89991 22334',
      address: '45 Green Park, T Nagar, Chennai, TN 600017',
    },
    paymentStatus: 'Failed',
    items: [
      { name: 'USB-C Hub', qty: 3, price: 899 },
      { name: 'Laptop Stand', qty: 1, price: 1299 },
    ],
  },
  {
    id: 'ORD-1004',
    customer: {
      name: 'Karan Verma',
      email: 'karan.verma@example.com',
      phone: '+91 99887 65432',
      address: '78 Sector 21, Rohini, New Delhi, DL 110085',
    },
    paymentStatus: 'Paid',
    items: [{ name: '27in Monitor', qty: 2, price: 12999 }],
  },
  {
    id: 'ORD-1005',
    customer: {
      name: 'Priya Nair',
      email: 'priya.nair@example.com',
      phone: '+91 91234 56780',
      address: '9 Marine Drive, Kochi, KL 682031',
    },
    paymentStatus: 'Pending',
    items: [
      { name: 'Desk Lamp', qty: 1, price: 1199 },
      { name: 'Notebook Set', qty: 4, price: 249 },
    ],
  },
  {
    id: 'ORD-1006',
    customer: {
      name: 'Rohit Desai',
      email: 'rohit.desai@example.com',
      phone: '+91 98765 43210',
      address: '56 Model Colony, Shivaji Nagar, Pune, MH 411016',
    },
    paymentStatus: 'Paid',
    items: [
      { name: 'Bluetooth Speaker', qty: 1, price: 2599 },
      { name: 'Phone Case', qty: 2, price: 399 },
    ],
  },
  {
    id: 'ORD-1007',
    customer: {
      name: 'Ananya Bose',
      email: 'ananya.bose@example.com',
      phone: '+91 97654 32109',
      address: '14 Salt Lake Sector V, Kolkata, WB 700091',
    },
    paymentStatus: 'Failed',
    items: [{ name: 'Gaming Headset', qty: 1, price: 4299 }],
  },
];

const invoices = {};
let invoiceCounter = 1;

function orderTotals(order) {
  const subtotal = order.items.reduce((sum, item) => sum + item.qty * item.price, 0);
  const tax = Math.round(subtotal * 0.18 * 100) / 100;
  const total = Math.round((subtotal + tax) * 100) / 100;
  return { subtotal, tax, total };
}

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function mockGetOrders() {
  await wait(300 + Math.random() * 300);
  return ORDERS.map((order) => {
    const { total } = orderTotals(order);
    return { id: order.id, customer: order.customer.name, total, paymentStatus: order.paymentStatus };
  });
}

export async function mockGetTemplates() {
  await wait(200);
  return TEMPLATES;
}

export async function mockCreateInvoice(payload) {
  await wait(400);

  const order = ORDERS.find((o) => o.id === payload.orderId);
  const template = TEMPLATES.find((t) => t.id === payload.templateId);

  if (!order) throw new Error('orderId is missing or unknown');
  if (!template) throw new Error('templateId is missing or unknown');
  if (!payload.paymentMethod) throw new Error('paymentMethod is required');

  const { subtotal, tax, total } = orderTotals(order);
  const id = `INV-${invoiceCounter++}`;

  const invoice = {
    id,
    orderId: order.id,
    date: payload.date,
    paymentMethod: payload.paymentMethod,
    notes: payload.notes || '',
    store: STORE,
    customer: order.customer,
    items: order.items,
    subtotal,
    tax,
    total,
    template,
  };

  invoices[id] = invoice;
  return invoice;
}

export async function mockGetInvoice(id) {
  await wait(250);
  const invoice = invoices[id];
  if (!invoice) throw new Error('Invoice not found');
  return invoice;
}
