import { useEffect, useRef, useState } from 'react';
import { getTemplates, createInvoice } from '../api.js';
import { useToast } from './ToastContext.jsx';

const PAYMENT_METHODS = ['Cash', 'Card', 'UPI', 'Net Banking', 'Wallet'];

export default function GenerateInvoiceModal({ order, onClose, onGenerated }) {
  const [templates, setTemplates] = useState([]);
  const [templatesStatus, setTemplatesStatus] = useState('loading'); // loading | ready | error
  const [templatesError, setTemplatesError] = useState('');
  const [selectedTemplateId, setSelectedTemplateId] = useState(null);
  const [showPreview, setShowPreview] = useState(false);
  const [templateHint, setTemplateHint] = useState('');

  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [paymentMethod, setPaymentMethod] = useState('');
  const [notes, setNotes] = useState('');

  const [submitting, setSubmitting] = useState(false);

  const toast = useToast();
  const overlayRef = useRef(null);

  useEffect(() => {
    getTemplates()
      .then((data) => {
        setTemplates(data);
        setTemplatesStatus('ready');
      })
      .catch((err) => {
        setTemplatesError(err.message);
        setTemplatesStatus('error');
      });
  }, []);

  useEffect(() => {
    function onKeyDown(e) {
      if (e.key === 'Escape') onClose();
    }
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const selectedTemplate = templates.find((t) => t.id === selectedTemplateId) || null;

  function handleSelectTemplate(tpl) {
    setSelectedTemplateId(tpl.id);
    setTemplateHint('');
    setShowPreview(false);
  }

  function handlePreviewToggle() {
    if (!selectedTemplate) {
      setTemplateHint('Pick a template first to preview it.');
      return;
    }
    setShowPreview((v) => !v);
  }

  async function handleSubmit(e) {
    e.preventDefault();

    if (!selectedTemplate) {
      setTemplateHint('Please select a template.');
      return;
    }

    setSubmitting(true);
    try {
      const invoice = await createInvoice({
        orderId: order.id,
        date,
        paymentMethod,
        templateId: selectedTemplate.id,
        notes: notes.trim(),
      });
      toast(`Invoice ${invoice.id} generated for ${order.id}`, 'success');
      onGenerated(invoice);
    } catch (err) {
      toast(err.message, 'error');
      setSubmitting(false);
    }
  }

  function handleOverlayClick(e) {
    if (e.target === overlayRef.current) onClose();
  }

  return (
    <div className="modal-overlay" ref={overlayRef} onClick={handleOverlayClick}>
      <div className="modal">
        <div className="modal-header">
          <div>
            <h3>Generate Invoice</h3>
            <div className="sub">{order.id} - {order.customer}</div>
          </div>
          <button className="modal-close" aria-label="Close" onClick={onClose}>&times;</button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <div>
              <div className="form-field">
                <label htmlFor="invoice-date">Invoice Date</label>
                <input
                  type="date"
                  id="invoice-date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  required
                />
              </div>

              <div className="form-field">
                <label htmlFor="payment-method">Payment Method</label>
                <select
                  id="payment-method"
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  required
                >
                  <option value="">Select a method</option>
                  {PAYMENT_METHODS.map((m) => (
                    <option key={m} value={m}>{m === 'Card' ? 'Credit / Debit Card' : m}</option>
                  ))}
                </select>
              </div>

              <div className="form-field">
                <label htmlFor="invoice-notes">Notes (optional)</label>
                <textarea
                  id="invoice-notes"
                  placeholder="Anything to add to the invoice..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>
            </div>

            <div>
              <div className="form-field" style={{ marginBottom: 8 }}>
                <label>Select Template</label>

                {templatesStatus === 'loading' && (
                  <div className="state-box" style={{ padding: 16, fontSize: 12 }}>Loading templates...</div>
                )}

                {templatesStatus === 'error' && (
                  <div className="state-box error" style={{ padding: 16, fontSize: 12 }}>{templatesError}</div>
                )}

                {templatesStatus === 'ready' && (
                  <div className="template-grid">
                    {templates.map((tpl) => (
                      <div
                        key={tpl.id}
                        className={`template-card${tpl.id === selectedTemplateId ? ' selected' : ''}`}
                        onClick={() => handleSelectTemplate(tpl)}
                      >
                        <span className="template-selected-badge">Selected</span>
                        <div className="template-swatch" style={{ background: tpl.accent }} />
                        <h4>{tpl.name}</h4>
                        <p>{tpl.description}</p>
                      </div>
                    ))}
                  </div>
                )}

                <div className="field-hint">{templateHint}</div>
              </div>

              <button type="button" className="btn btn-secondary btn-sm" onClick={handlePreviewToggle}>
                Preview Template
              </button>

              {showPreview && selectedTemplate && (
                <div className="template-preview-box visible" style={{ color: selectedTemplate.accent, fontFamily: selectedTemplate.font }}>
                  <div style={{ fontWeight: 700, marginBottom: 8, color: selectedTemplate.accent }}>
                    {selectedTemplate.name} preview
                  </div>
                  <div className="preview-line" />
                  <div className="preview-line" />
                  <div className="preview-line" />
                </div>
              )}
            </div>

            <div className="modal-footer">
              <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                {submitting ? 'Generating...' : 'Generate Invoice'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
