import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api/client';
import type { EventItem } from '../api/types';
import { FALLBACK_IMG } from '../components/EventCard';
import { ErrorBox, Loader } from '../components/Feedback';
import { MAX_PER_EVENT, useCart } from '../context/CartContext';
import { CATEGORY_LABEL, longDate, money } from '../utils/format';

export function EventDetail() {
  const { id } = useParams();
  const { add } = useCart();
  const [event, setEvent] = useState<EventItem | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    api<EventItem>(`/events/${id}`).then(setEvent).catch((e) => setError(e.message));
  }, [id]);

  if (error) return <ErrorBox message={error} />;
  if (!event) return <Loader />;

  const max = Math.min(MAX_PER_EVENT, event.availableSeats);
  const soldOut = event.availableSeats === 0;
  const sold = Math.round(((event.capacity - event.availableSeats) / event.capacity) * 100);

  return (
    <article className="detail">
      <Link to="/" className="link back">
        ← Volver a la cartelera
      </Link>
      <div className="detail-grid">
        <div className="detail-img">
          <img
            src={event.imageUrl || FALLBACK_IMG}
            alt={event.name}
            onError={(e) => (e.currentTarget.style.visibility = 'hidden')}
          />
        </div>
        <div className="detail-info">
          <span className="tag inline">{CATEGORY_LABEL[event.category]}</span>
          <h1>{event.name}</h1>
          <p className="detail-date">{longDate(event.date)}</p>
          <p className="muted">
            {event.venue} · {event.city}
          </p>
          <p className="description">{event.description}</p>

          <div className="meter" title={`${sold}% vendido`}>
            <div style={{ width: `${sold}%` }} />
          </div>
          <p className="muted small">
            {event.availableSeats} de {event.capacity} boletos disponibles
          </p>

          <div className="buy-box">
            <span className="price big">{money(event.price)}</span>
            {soldOut ? (
              <span className="badge status-cancelled">Agotado</span>
            ) : (
              <>
                <div className="qty">
                  <button onClick={() => setQuantity((q) => Math.max(1, q - 1))} disabled={quantity <= 1}>
                    −
                  </button>
                  <span>{quantity}</span>
                  <button onClick={() => setQuantity((q) => Math.min(max, q + 1))} disabled={quantity >= max}>
                    +
                  </button>
                </div>
                <button className="btn" onClick={() => add(event, quantity)}>
                  Agregar {money(event.price * quantity)}
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
