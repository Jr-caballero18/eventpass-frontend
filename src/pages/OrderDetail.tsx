import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api/client';
import type { Order } from '../api/types';
import { ErrorBox, Loader } from '../components/Feedback';
import { StatusBadge } from '../components/StatusBadge';
import { longDate, money, qrUrl } from '../utils/format';
import { usePayOrder } from './usePayOrder';

export function OrderDetail() {
  const { id } = useParams();
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState<string | null>(null);
  const { pay, payingId, payError } = usePayOrder();

  useEffect(() => {
    api<Order>(`/orders/id/${id}`).then(setOrder).catch((e) => setError(e.message));
  }, [id]);

  if (error) return <ErrorBox message={error} />;
  if (!order) return <Loader />;

  // Los boletos QR solo se muestran cuando la orden ya se pagó
  const ticketsReady = order.paid && order.status !== 'CANCELLED';

  return (
    <section>
      <Link to="/orders" className="link back">
        ← Mis boletos
      </Link>
      <div className="page-head">
        <div>
          <h1>Orden #{order.id.slice(0, 8).toUpperCase()}</h1>
          <p className="muted">Creada el {longDate(order.createdAt)}</p>
        </div>
        <StatusBadge status={order.status} />
      </div>

      <ErrorBox message={payError} />

      {order.status === 'PENDING' && (
        <div className="notice">
          <span>Tu orden está apartada pero aún no se paga. Los boletos aparecerán aquí al pagar.</span>
          <button className="btn small" disabled={payingId === order.id} onClick={() => pay(order.id)}>
            {payingId ? 'Abriendo Stripe…' : `Pagar ${money(order.totalAmount)}`}
          </button>
        </div>
      )}

      <div className="tickets">
        {order.orderItems.map((item) => (
          <div key={item.id} className={`ticket ${ticketsReady ? '' : 'locked'}`}>
            <div className="ticket-main">
              <span className="eyebrow">Boleto de acceso</span>
              <h3>{item.eventName}</h3>
              <p className="muted">
                {item.quantity} acceso{item.quantity === 1 ? '' : 's'} · {money(item.price)} c/u
              </p>
              <p className="mono small">Folio {item.ticketCode}</p>
              <p className="muted small">A nombre de {order.customerName}</p>
            </div>
            <div className="ticket-stub">
              {ticketsReady ? (
                <img src={qrUrl(item.ticketCode)} alt={`QR ${item.ticketCode}`} width={120} height={120} />
              ) : (
                <span className="lock">🔒</span>
              )}
            </div>
          </div>
        ))}
      </div>

      <div className="summary card">
        <div className="total-row">
          <span>Total ({order.totalItems} boletos)</span>
          <strong>{money(order.totalAmount)}</strong>
        </div>
        {order.paidAt && <p className="muted small">Pagada el {longDate(order.paidAt)}</p>}
        {order.orderReceipts?.receiptUrl && (
          <a href={order.orderReceipts.receiptUrl} target="_blank" rel="noreferrer" className="link">
            Ver recibo de Stripe ↗
          </a>
        )}
      </div>
    </section>
  );
}
