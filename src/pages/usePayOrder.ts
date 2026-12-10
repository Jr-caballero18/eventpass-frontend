import { useState } from 'react';
import { api } from '../api/client';
import type { PaymentSession } from '../api/types';

// Pide al gateway una nueva sesión de Stripe para una orden PENDING
export function usePayOrder() {
  const [payingId, setPayingId] = useState<string | null>(null);
  const [payError, setPayError] = useState<string | null>(null);

  const pay = async (orderId: string) => {
    setPayingId(orderId);
    setPayError(null);
    try {
      const session = await api<PaymentSession>(`/orders/${orderId}/pay`, { method: 'POST' });
      window.location.href = session.url;
    } catch (e) {
      setPayError((e as Error).message);
      setPayingId(null);
    }
  };

  return { pay, payingId, payError };
}
