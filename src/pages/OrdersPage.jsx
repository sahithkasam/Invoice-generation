import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getOrders } from '../api.js';
import { formatCurrency, statusClass } from '../format.js';
import { useToast } from '../components/ToastContext.jsx';
import GenerateInvoiceModal from '../components/GenerateInvoiceModal.jsx';

// remembers which orders already have an invoice, so the Preview button works across reloads
function loadGeneratedMap() {
  try {
    return JSON.parse(localStorage.getItem('generatedInvoices') || '{}');
  } catch (err) {
    return {};
  }
}

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [status, setStatus] = useState('loading'); // loading | ready | error
  const [errorMsg, setErrorMsg] = useState('');
  const [generated, setGenerated] = useState(loadGeneratedMap);
  const [activeOrder, setActiveOrder] = useState(null);

  const toast = useToast();
  const navigate = useNavigate();

  function fetchOrders() {
    setStatus('loading');
    getOrders()
      .then((data) => {
        setOrders(data);
        setStatus('ready');
      })
      .catch((err) => {
        setErrorMsg(err.message);
        setStatus('error');
      });
  }

  useEffect(fetchOrders, []);

  function handleInvoiceGenerated(order, invoice) {
    const next = { ...generated, [order.id]: invoice.id };
    setGenerated(next);
    localStorage.setItem('generatedInvoices', JSON.stringify(next));
    setActiveOrder(null);
  }

  function handlePreview(orderId) {
    const invoiceId = generated[orderId];
    if (!invoiceId) {
      toast('Generate an invoice for this order first.', 'error');
      return;
    }
    navigate(`/invoice/${invoiceId}`);
  }

  return (
    <>
      <header className="topbar">
        <h1>Orders</h1>
      </header>

      <main className="page">
        <div className="card">
          <div className="section-heading">
            <h2>All orders</h2>
            <button className="btn btn-secondary btn-sm" onClick={fetchOrders}>Refresh</button>
          </div>

          {status === 'loading' && (
            <div className="state-box">
              <div className="spinner" />
              Loading orders...
            </div>
          )}

          {status === 'error' && (
            <div className="state-box error">
              {errorMsg}
              <br />
              <button className="btn btn-secondary btn-sm" style={{ marginTop: 10 }} onClick={fetchOrders}>
                Try again
              </button>
            </div>
          )}

          {status === 'ready' && (
            <>
              <table className="orders-table">
                <thead>
                  <tr>
                    <th>Order ID</th>
                    <th>Customer</th>
                    <th>Total</th>
                    <th>Payment Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((order) => (
                    <tr key={order.id}>
                      <td>{order.id}</td>
                      <td>{order.customer}</td>
                      <td>{formatCurrency(order.total)}</td>
                      <td><span className={`status-pill ${statusClass(order.paymentStatus)}`}>{order.paymentStatus}</span></td>
                      <td className="actions-cell">
                        <button className="btn btn-primary btn-sm" onClick={() => setActiveOrder(order)}>Generate Invoice</button>
                        <button className="btn btn-secondary btn-sm" onClick={() => handlePreview(order.id)}>Preview</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div className="orders-cards">
                {orders.map((order) => (
                  <div className="order-card" key={order.id}>
                    <div className="order-card-row"><span className="label">Order ID</span><span>{order.id}</span></div>
                    <div className="order-card-row"><span className="label">Customer</span><span>{order.customer}</span></div>
                    <div className="order-card-row"><span className="label">Total</span><span>{formatCurrency(order.total)}</span></div>
                    <div className="order-card-row">
                      <span className="label">Status</span>
                      <span className={`status-pill ${statusClass(order.paymentStatus)}`}>{order.paymentStatus}</span>
                    </div>
                    <div className="order-card-actions">
                      <button className="btn btn-primary btn-sm" onClick={() => setActiveOrder(order)}>Generate Invoice</button>
                      <button className="btn btn-secondary btn-sm" onClick={() => handlePreview(order.id)}>Preview</button>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </main>

      {activeOrder && (
        <GenerateInvoiceModal
          order={activeOrder}
          onClose={() => setActiveOrder(null)}
          onGenerated={(invoice) => handleInvoiceGenerated(activeOrder, invoice)}
        />
      )}
    </>
  );
}
