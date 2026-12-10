export type Role = 'USER' | 'ADMIN';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  phone?: string | null;
}

export interface Profile extends User {
  isActive: boolean;
  lastLogin: string | null;
  createdAt: string;
}

export interface Session {
  user: User;
  token: string;
}

export const CATEGORIES = [
  'CONCIERTO',
  'TEATRO',
  'DEPORTE',
  'FESTIVAL',
  'CONFERENCIA',
] as const;
export type Category = (typeof CATEGORIES)[number];

export interface EventItem {
  id: number;
  name: string;
  description: string;
  category: Category;
  venue: string;
  city: string;
  date: string;
  price: number;
  imageUrl: string | null;
  capacity: number;
  availableSeats: number;
}

export interface Paginated<T> {
  data: T[];
  meta: { total: number; page: number; lastPage: number };
}

export const ORDER_STATUSES = [
  'PENDING',
  'PAID',
  'PROCESSING',
  'DELIVERED',
  'CANCELLED',
] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export interface OrderItem {
  id: string;
  eventId: number;
  eventName: string;
  quantity: number;
  price: number;
  ticketCode: string;
}

export interface Order {
  id: string;
  totalAmount: number;
  totalItems: number;
  status: OrderStatus;
  paid: boolean;
  paidAt: string | null;
  userId: string;
  customerName: string;
  customerEmail: string;
  paymentUrl: string | null;
  createdAt: string;
  orderItems: OrderItem[];
  orderReceipts: { receiptUrl: string } | null;
}

export interface PaymentSession {
  url: string;
}
