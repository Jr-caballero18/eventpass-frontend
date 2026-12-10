import { Link, useSearchParams } from 'react-router-dom';

export function PaymentResult({ ok }: { ok: boolean }) {
  const [params] = useSearchParams();
  const orderId = params.get('orderId');

  return (
    <div className="result card">
      <div className={`result-icon ${ok ? 'ok' : 'bad'}`}>{ok ? '✓' : '✕'}</div>
      <h1>{ok ? '¡Pago recibido!' : 'Pago cancelado'}</h1>
      <p className="muted">
        {ok
          ? 'Stripe confirmó tu pago. En unos segundos tu orden cambiará a "Pagada" y te llegarán los boletos por correo.'
          : 'No se realizó ningún cargo. Tu orden sigue pendiente y puedes pagarla después.'}
      </p>
      <div className="result-actions">
        {orderId && (
          <Link to={`/orders/${orderId}`} className="btn">
            Ver mi orden
          </Link>
        )}
        <Link to="/" className="btn ghost">
          Seguir explorando
        </Link>
      </div>
    </div>
  );
}
