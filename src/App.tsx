import { Route, Routes } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { CartDrawer } from './components/CartDrawer';
import { Protected } from './components/Protected';
import { Home } from './pages/Home';
import { EventDetail } from './pages/EventDetail';
import { AuthPage } from './pages/Auth';
import { Orders } from './pages/Orders';
import { OrderDetail } from './pages/OrderDetail';
import { PaymentResult } from './pages/PaymentResult';
import { Profile } from './pages/Profile';
import { Admin } from './pages/Admin';

export default function App() {
  return (
    <>
      <Navbar />
      <main className="container">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/events/:id" element={<EventDetail />} />
          <Route path="/login" element={<AuthPage mode="login" />} />
          <Route path="/register" element={<AuthPage mode="register" />} />
          <Route path="/orders" element={<Protected><Orders /></Protected>} />
          <Route path="/orders/:id" element={<Protected><OrderDetail /></Protected>} />
          <Route path="/profile" element={<Protected><Profile /></Protected>} />
          <Route path="/admin" element={<Protected role="ADMIN"><Admin /></Protected>} />
          <Route path="/payment/success" element={<PaymentResult ok />} />
          <Route path="/payment/cancel" element={<PaymentResult ok={false} />} />
          <Route path="*" element={<p className="muted empty">Página no encontrada.</p>} />
        </Routes>
      </main>
      <footer className="footer">
        EventPass · Microservicios con NestJS + NATS · Sistemas Distribuidos
      </footer>
      <CartDrawer />
    </>
  );
}
