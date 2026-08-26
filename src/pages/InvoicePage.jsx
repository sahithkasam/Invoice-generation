import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getInvoice } from '../api.js';
import { formatCurrency, formatDate } from '../format.js';
import { useToast } from '../components/ToastContext.jsx';

export default function InvoicePage() {
  const { id } = useParams();
  const [invoice, setInvoice] = useState(null);
  const [status, setStatus] = useState('loading'); // loading | ready | error
  const [errorMsg, setErrorMsg] = useState('');
  const toast = useToast();

  useEffect(() => {
    setStatus('loading');
    getInvoice(id)
      .then((data) => {
        setInvoice(data);
        setStatus('ready');
      })
      .catch((err) => {
        setErrorMsg(err.message);
        setStatus('error');
      });
  }, [id]);

  return (
    <>
      <header className="topbar">
        <h1>Invoice</h1>
      </header>

      <main className="page">
        <Link to="/" className="back-link">&larr; Back to orders</Link>

        {status === 'loading' && (
          <div className="state-box">
            <div className="spinner" />
            Loading invoice...
          </div>
        )}

        {status === 'error' && <div className="state-box error">{errorMsg}</div>}

        {status === 'ready' && invoice && (
          <>
            <div
              className="invoice-sheet"
              style={{ '--accent': invoice.template?.accent || '#2f5d50', fontFamily: invoice.template?.font || 'inherit' }}
            >
              <div className="invoice-top">
                <div>
                  <h2>{invoice.store.name}</h2>
                  <div className="store-address">
                    {invoice.store.address}<br />
                    GSTIN: {invoice.store.gstin}<br />
                    {invoice.store.email} &middot; {invoice.store.phone}
                  </div>
                </div>
                <div className="invoice-meta">
                  Invoice #{invoice.id}<br />
                  Order {invoice.orderId}<br />
                  Date: {formatDate(invoice.date)}<br />
                  Payment: {invoice.paymentMethod}
                </div>
              </div>

              <div className="invoice-parties">
                <div className="block">
                  <h5>Billed To</h5>
                  <p>
                    {invoice.customer.name}<br />
                    {invoice.customer.address}<br />
                    {invoice.customer.email}<br />
                    {invoice.customer.phone}
                  </p>
                </div>
              </div>

              <table className="invoice-items">
                <thead>
                  <tr>
                    <th>Item</th>
                    <th>Qty</th>
                    <th>Price</th>
                    <th>Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {invoice.items.map((item, i) => (
                    <tr key={i}>
                      <td>{item.name}</td>
                      <td>{item.qty}</td>
                      <td>{formatCurrency(item.price)}</td>
                      <td>{formatCurrency(item.qty * item.price)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div className="invoice-totals">
                <div className="row"><span>Subtotal</span><span>{formatCurrency(invoice.subtotal)}</span></div>
                <div className="row"><span>Tax (18%)</span><span>{formatCurrency(invoice.tax)}</span></div>
                <div className="row total"><span>Total</span><span>{formatCurrency(invoice.total)}</span></div>
              </div>

              {invoice.notes && (
                <div className="invoice-notes"><strong>Notes:</strong> {invoice.notes}</div>
              )}
            </div>

            <div className="invoice-actions">
              <button
                className="btn btn-secondary"
                onClick={() => toast('PDF export needs a backend endpoint - not wired up yet.', 'error')}
              >
                Download PDF
              </button>
              <button className="btn btn-primary" onClick={() => window.print()}>Print</button>
            </div>
          </>
        )}
      </main>
    </>
  );
}
