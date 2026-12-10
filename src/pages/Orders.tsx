import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client';
import { ORDER_STATUSES } from '../api/types';
import type { Order, OrderStatus, Paginated } from '../api/types';
import { ErrorBox, Loader } from '../components/Feedback';
import { StatusBadge } from '../components/StatusBadge';
import { money, shortDate, STATUS_LABEL } from '../utils/format';
import { usePayOrder } from './usePayOrder';

export function Orders() {
  const [status, setStatus] = useState<OrderStatus | ''>('');
  const [page, setPage] = useState(1);
  const [result, setResult] = useState<Paginated<Order> | null>(null);
  const [error, setError] = useState<string | null>(null);
  const { pay, payingId, payError } = usePayOrder();

  useEffect(() => {
    setResult(null);
    api<Paginated<Order>>('/orders', { query: { page, limit: 8, status } })
      .then(setResult)
      .catch((e) => setError(e.message));
  }, [page, status]);

  return (
    <section>
      <div className="page-head">
        <h1>Mis boletos</h1>
        <select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value as OrderStatus | '');
            setPage(1);
          }}
        >
          <option value="">Todas las órdenes</option>
          {ORDER_STATUSES.map((s) => (
            <option key={s} value={s}>
              {STATUS_LABEL[s]}
            </option>
          ))}
        </select>
      </div>

      <ErrorBox message={error ?? payError} />
      {!result && !error && <Loader />}
      {result?.data.length === 0 && (
        <div className="empty card">
          <p>Todavía no tienes órdenes.</p>
          <Link to="/" className="btn small">
            Explorar eventos
          </Link>
        </div>
      )}

      <div className="order-list">
        {result?.data.map((order) => (
          <div key={order.id} className="order-row card">
            <div>
              <Link to={`/orders/${order.id}`} className="order-id">
                #{order.id.slice(0, 8).toUpperCase()}
              </Link>
              <p className="muted small">{shortDate(order.createdAt)}</p>
            </div>
            <div className="order-events">
              {order.orderItems.map((item) => (
                <span key={item.id}>
                  {item.quantity}× {item.eventName}
                </span>
              ))}
            </div>
            <StatusBadge status={order.status} />
            <strong>{money(order.totalAmount)}</strong>
            <div className="row-actions">
              {order.status === 'PENDING' && (
                <button className="btn small" disabled={payingId === order.id} onClick={() => pay(order.id)}>
                  {payingId === order.id ? 'Abriendo…' : 'Pagar'}
                </button>
              )}
              <Link to={`/orders/${order.id}`} className="btn ghost small">
                Ver
              </Link>
            </div>
          </div>
        ))}
      </div>

      {result && result.meta.lastPage > 1 && (
        <div className="pager">
          <button className="btn ghost small" disabled={page <= 1} onClick={() => setPage(page - 1)}>
            ← Anterior
          </button>
          <span className="muted">
            Página {result.meta.page} de {result.meta.lastPage}
          </span>
          <button
            className="btn ghost small"
            disabled={page >= result.meta.lastPage}
            onClick={() => setPage(page + 1)}
          >
            Siguiente →
          </button>
        </div>
      )}
    </section>
  );
}
