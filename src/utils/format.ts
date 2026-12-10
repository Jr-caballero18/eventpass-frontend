export const money = (value: number) =>
  new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(value);

export const longDate = (iso: string) =>
  new Intl.DateTimeFormat('es-MX', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(iso));

export const shortDate = (iso: string) =>
  new Intl.DateTimeFormat('es-MX', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(new Date(iso));

export const dateParts = (iso: string) => {
  const d = new Date(iso);
  return {
    day: d.toLocaleDateString('es-MX', { day: '2-digit' }),
    month: d.toLocaleDateString('es-MX', { month: 'short' }).replace('.', ''),
    time: d.toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' }),
  };
};

export const qrUrl = (code: string, size = 160) =>
  `https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&margin=0&data=${encodeURIComponent(code)}`;

export const STATUS_LABEL: Record<string, string> = {
  PENDING: 'Pendiente de pago',
  PAID: 'Pagada',
  PROCESSING: 'En proceso',
  DELIVERED: 'Entregada',
  CANCELLED: 'Cancelada',
};

export const CATEGORY_LABEL: Record<string, string> = {
  CONCIERTO: 'Concierto',
  TEATRO: 'Teatro',
  DEPORTE: 'Deporte',
  FESTIVAL: 'Festival',
  CONFERENCIA: 'Conferencia',
};
