import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import type { EventItem } from '../api/types';

export interface CartLine {
  event: EventItem;
  quantity: number;
}

interface CartState {
  lines: CartLine[];
  open: boolean;
  setOpen: (open: boolean) => void;
  add: (event: EventItem, quantity: number) => void;
  setQuantity: (eventId: number, quantity: number) => void;
  remove: (eventId: number) => void;
  clear: () => void;
  totalItems: number;
  totalAmount: number;
}

const CART_KEY = 'eventpass.cart';
export const MAX_PER_EVENT = 10; // mismo límite que valida el backend

const CartContext = createContext<CartState | null>(null);

const loadCart = (): CartLine[] => {
  try {
    return JSON.parse(localStorage.getItem(CART_KEY) ?? '[]');
  } catch {
    return [];
  }
};

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>(loadCart);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(lines));
    } catch {
      /* almacenamiento no disponible */
    }
  }, [lines]);

  const limit = (event: EventItem, quantity: number) =>
    Math.max(1, Math.min(quantity, MAX_PER_EVENT, event.availableSeats));

  const add = (event: EventItem, quantity: number) => {
    setLines((prev) => {
      const found = prev.find((line) => line.event.id === event.id);
      if (found) {
        return prev.map((line) =>
          line.event.id === event.id
            ? { event, quantity: limit(event, line.quantity + quantity) }
            : line,
        );
      }
      return [...prev, { event, quantity: limit(event, quantity) }];
    });
    setOpen(true);
  };

  const setQuantity = (eventId: number, quantity: number) =>
    setLines((prev) =>
      prev.map((line) =>
        line.event.id === eventId ? { ...line, quantity: limit(line.event, quantity) } : line,
      ),
    );

  const remove = (eventId: number) =>
    setLines((prev) => prev.filter((line) => line.event.id !== eventId));

  const clear = () => setLines([]);

  const { totalItems, totalAmount } = useMemo(
    () =>
      lines.reduce(
        (acc, line) => ({
          totalItems: acc.totalItems + line.quantity,
          totalAmount: acc.totalAmount + line.quantity * line.event.price,
        }),
        { totalItems: 0, totalAmount: 0 },
      ),
    [lines],
  );

  return (
    <CartContext.Provider
      value={{ lines, open, setOpen, add, setQuantity, remove, clear, totalItems, totalAmount }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside CartProvider');
  return ctx;
}
