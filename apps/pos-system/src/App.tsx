import { Routes, Route } from 'react-router-dom';
import { Orders } from './pages/Orders';
import { Menu } from './pages/Menu';
import { Checkout } from './pages/Checkout';
import { CashierPOS } from './pages/CashierPOS';
import { PinLogin } from './pages/PinLogin';
import { Layout } from './components/Layout';
import { ProtectedRoute } from './components/ProtectedRoute';

function App() {
  return (
    <Routes>
      <Route path="/login" element={<PinLogin />} />
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <CashierPOS />
          </ProtectedRoute>
        }
      />
      <Route
        path="/checkout"
        element={
          <ProtectedRoute>
            <Layout>
              <Checkout />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/orders"
        element={
          <ProtectedRoute>
            <Layout>
              <Orders />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/menu"
        element={
          <ProtectedRoute>
            <Layout>
              <Menu />
            </Layout>
          </ProtectedRoute>
        }
      />
    </Routes>
  );
}

export default App;