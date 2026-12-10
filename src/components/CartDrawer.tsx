import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api/client';
import type { Order, PaymentSession } from '../api/types';
import { useAuth } from '../context/AuthContext';
import { MAX_PER_EVENT, useCart } from '../context/CartContext';
import { money, shortDate } from '../utils/format';
import { ErrorBox } from './Feedback';

export function CartDrawer() {
  const { lines, open, setOpen, setQuantity, remove, clear, totalAmount, totalItems } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [paying, setPaying] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const checkout = async () => {
    if (!user) {
      setOpen(false);
      navigate('/login', { state: { from: '/' } });
      return;
    }
    setPaying(true);
    setError(null);
    try {
      
      const { paymentSession } = await api<{ order: Order; paymentSession: PaymentSession }>(
        '/orders',
        {
          method: 'POST',
          body: {
            items: lines.map((line) => ({ eventId: line.event.id, quantity: line.quantity })),
          },
        },
      );
      clear();
      window.location.href = paymentSession.url; 
    } catch (e) {
      setError((e as Error).message);
      setPaying(false);
    }
  };

  return (
    <>
      <div className={`overlay ${open ? 'show' : ''}`} onClick={() => setOpen(false)} />
      <aside className={`drawer ${open ? 'open' : ''}`} aria-hidden={!open}>
        <div className="drawer-head">
          <h2>Tu carrito</h2>
          <button className="icon-btn" onClick={() => setOpen(false)} aria-label="Cerrar">
            ✕
          </button>
        </div>

        {lines.length === 0 ? (
          <p className="muted empty">Aún no agregas boletos.</p>
        ) : (
          <ul className="cart-lines">
            {lines.map(({ event, quantity }) => (
              <li key={event.id}>
                <div>
                  <strong>{event.name}</strong>
                  <span className="muted small">
                    {shortDate(event.date)} · {money(event.price)} c/u
                  </span>
                </div>
                <div className="qty">
                  <button onClick={() => setQuantity(event.id, quantity - 1)} disabled={quantity <= 1}>
                    −
                  </button>
                  <span>{quantity}</span>
                  <button
                    onClick={() => setQuantity(event.id, quantity + 1)}
                    disabled={quantity >= Math.min(MAX_PER_EVENT, event.availableSeats)}
                  >
                    +
                  </button>
                </div>
                <button className="link danger small" onClick={() => remove(event.id)}>
                  Quitar
                </button>
              </li>
            ))}
          </ul>
        )}

        <div className="drawer-foot">
          <ErrorBox message={error} />
          <div className="total-row">
            <span>
              {totalItems} boleto{totalItems === 1 ? '' : 's'}
            </span>
            <strong>{money(totalAmount)}</strong>
          </div>
          <button className="btn block" disabled={lines.length === 0 || paying} onClick={checkout}>
            {paying ? 'Creando orden…' : user ? 'Pagar con Stripe' : 'Inicia sesión para pagar'}
          </button>
        </div>
      </aside>
    </>
  );
}
