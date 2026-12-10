import { Link } from 'react-router-dom';
import type { EventItem } from '../api/types';
import { CATEGORY_LABEL, dateParts, money } from '../utils/format';

export const FALLBACK_IMG =
  'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=900';

export function EventCard({ event }: { event: EventItem }) {
  const { day, month, time } = dateParts(event.date);
  const soldOut = event.availableSeats === 0;
  const fewLeft = !soldOut && event.availableSeats <= event.capacity * 0.1;

  return (
    <Link to={`/events/${event.id}`} className={`event-card ${soldOut ? 'sold-out' : ''}`}>
      <div className="event-img">
        <img
          src={event.imageUrl || FALLBACK_IMG}
          alt=""
          loading="lazy"
          onError={(e) => (e.currentTarget.style.visibility = 'hidden')}
        />
        <span className="tag">{CATEGORY_LABEL[event.category] ?? event.category}</span>
      </div>
      <div className="event-body">
        <div className="stub">
          <span className="stub-day">{day}</span>
          <span className="stub-month">{month}</span>
          <span className="stub-time">{time}</span>
        </div>
        <div className="event-info">
          <h3>{event.name}</h3>
          <p className="muted">
            {event.venue} · {event.city}
          </p>
          <div className="event-foot">
            <span className="price">{money(event.price)}</span>
            {soldOut ? (
              <span className="seats danger">Agotado</span>
            ) : (
              <span className={`seats ${fewLeft ? 'warn' : ''}`}>
                {event.availableSeats} disponibles
              </span>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}
