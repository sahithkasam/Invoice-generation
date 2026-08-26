import { Routes, Route } from 'react-router-dom';
import OrdersPage from './pages/OrdersPage.jsx';
import InvoicePage from './pages/InvoicePage.jsx';
import { ToastProvider } from './components/ToastContext.jsx';

export default function App() {
  return (
    <ToastProvider>
      <Routes>
        <Route path="/" element={<OrdersPage />} />
        <Route path="/invoice/:id" element={<InvoicePage />} />
      </Routes>
    </ToastProvider>
  );
}
