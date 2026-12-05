import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './auth/AuthContext';
import { Login } from './pages/Login';
import { AppShell } from './components/shell/AppShell';
import { InvoicePage } from './pages/InvoicePage';
import { Dashboard } from './components/modules/Dashboard';
import { Pos } from './components/modules/Pos';
import { Products } from './components/modules/Products';
import { Categories } from './components/modules/Categories';
import { SalesHistory } from './components/modules/SalesHistory';
import { Customers } from './components/modules/Customers';
import { Stock } from './components/modules/Stock';
import { Users } from './components/modules/Users';
import { Settings } from './components/modules/Settings';
import { Audit } from './components/modules/Audit';

export default function App() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center">
        <div className="w-12 h-12 rounded-xl bg-br-green animate-pulse" />
      </div>
    );
  }

  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to="/" replace /> : <Login />} />

      {/* Ruta dedicada de factura — sin AppShell, layout limpio */}
      <Route path="/factura/:id" element={<InvoicePage />} />
      <Route path="/factura/:id/print" element={<InvoicePage autoPrint />} />

      {/* Rutas protegidas con AppShell */}
      <Route path="/*" element={
        user ? (
          <AppShell>
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/pos" element={<Pos />} />
              <Route path="/products" element={<Products />} />
              <Route path="/categories" element={<Categories />} />
              <Route path="/sales" element={<SalesHistory />} />
              <Route path="/customers" element={<Customers />} />
              <Route path="/stock" element={<Stock />} />
              <Route path="/users" element={<Users />} />
              <Route path="/settings" element={<Settings />} />
              <Route path="/audit" element={<Audit />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </AppShell>
        ) : <Navigate to="/login" replace />
      } />
    </Routes>
  );
}
