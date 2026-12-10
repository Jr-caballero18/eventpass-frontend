import { useCallback, useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { api } from '../api/client';
import { CATEGORIES, ORDER_STATUSES } from '../api/types';
import type { Category, EventItem, Order, OrderStatus, Paginated } from '../api/types';
import { ErrorBox, Loader } from '../components/Feedback';
import { StatusBadge } from '../components/StatusBadge';
import { CATEGORY_LABEL, money, shortDate, STATUS_LABEL } from '../utils/format';

export function Admin() {
  const [tab, setTab] = useState<'events' | 'orders'>('events');
  return (
    <section>
      <div className="page-head">
        <h1>Panel de administración</h1>
        <div className="tabs">
          <button className={tab === 'events' ? 'active' : ''} onClick={() => setTab('events')}>
            Eventos
          </button>
          <button className={tab === 'orders' ? 'active' : ''} onClick={() => setTab('orders')}>
            Órdenes
          </button>
        </div>
      </div>
      {tab === 'events' ? <EventsAdmin /> : <OrdersAdmin />}
    </section>
  );
}

//Eventos
interface EventForm {
  name: string;
  description: string;
  category: Category;
  venue: string;
  city: string;
  date: string; 
  price: string;
  capacity: string;
  imageUrl: string;
}

const emptyForm: EventForm = {
  name: '',
  description: '',
  category: 'CONCIERTO',
  venue: '',
  city: '',
  date: '',
  price: '',
  capacity: '',
  imageUrl: '',
};

const toLocalInput = (iso: string) => {
  const d = new Date(iso);
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
};

function EventsAdmin() {
  const [events, setEvents] = useState<EventItem[] | null>(null);
  const [form, setForm] = useState<EventForm>(emptyForm);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const load = useCallback(() => {
    api<Paginated<EventItem>>('/events', { query: { limit: 100 } })
      .then((r) => setEvents(r.data))
      .catch((e) => setError(e.message));
  }, []);

  useEffect(load, [load]);

  const set = (key: keyof EventForm) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm({ ...form, [key]: e.target.value });

  const startEdit = (event: EventItem) => {
    setEditingId(event.id);
    setForm({
      name: event.name,
      description: event.description,
      category: event.category,
      venue: event.venue,
      city: event.city,
      date: toLocalInput(event.date),
      price: String(event.price),
      capacity: String(event.capacity),
      imageUrl: event.imageUrl ?? '',
    });
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const reset = () => {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(false);
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    const body = {
      name: form.name,
      description: form.description,
      category: form.category,
      venue: form.venue,
      city: form.city,
      date: new Date(form.date).toISOString(),
      price: Number(form.price),
      capacity: Number(form.capacity),
      ...(form.imageUrl && { imageUrl: form.imageUrl }),
    };
    try {
      if (editingId) {
        await api(`/events/${editingId}`, { method: 'PATCH', body });
      } else {
        await api('/events', { method: 'POST', body });
      }
      reset();
      load();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSaving(false);
    }
  };

  const remove = async (event: EventItem) => {
    if (!window.confirm(`¿Dar de baja "${event.name}"?`)) return;
    try {
      await api(`/events/${event.id}`, { method: 'DELETE' });
      load();
    } catch (err) {
      setError((err as Error).message);
    }
  };

  return (
    <>
      <ErrorBox message={error} />
      {!showForm && (
        <button className="btn" onClick={() => setShowForm(true)}>
          + Nuevo evento
        </button>
      )}

      {showForm && (
        <form className="card admin-form" onSubmit={submit}>
          <h2>{editingId ? 'Editar evento' : 'Nuevo evento'}</h2>
          <div className="form-grid">
            <label className="span-2">
              Nombre
              <input required minLength={3} value={form.name} onChange={set('name')} />
            </label>
            <label className="span-2">
              Descripción
              <textarea required rows={3} value={form.description} onChange={set('description')} />
            </label>
            <label>
              Categoría
              <select value={form.category} onChange={set('category')}>
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {CATEGORY_LABEL[c]}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Fecha y hora
              <input type="datetime-local" required value={form.date} onChange={set('date')} />
            </label>
            <label>
              Recinto
              <input required value={form.venue} onChange={set('venue')} />
            </label>
            <label>
              Ciudad
              <input required value={form.city} onChange={set('city')} />
            </label>
            <label>
              Precio (MXN)
              <input type="number" min={0} step="0.01" required value={form.price} onChange={set('price')} />
            </label>
            <label>
              Capacidad
              <input type="number" min={1} step="1" required value={form.capacity} onChange={set('capacity')} />
            </label>
            <label className="span-2">
              URL de imagen <span className="muted">(opcional)</span>
              <input type="url" value={form.imageUrl} onChange={set('imageUrl')} />
            </label>
          </div>
          <div className="form-actions">
            <button type="button" className="btn ghost" onClick={reset}>
              Cancelar
            </button>
            <button className="btn" disabled={saving}>
              {saving ? 'Guardando…' : editingId ? 'Guardar cambios' : 'Crear evento'}
            </button>
          </div>
        </form>
      )}

      {!events ? (
        <Loader />
      ) : (
        <div className="table-wrap card">
          <table>
            <thead>
              <tr>
                <th>Evento</th>
                <th>Fecha</th>
                <th>Precio</th>
                <th>Vendidos</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {events.map((event) => (
                <tr key={event.id}>
                  <td>
                    <strong>{event.name}</strong>
                    <span className="muted small block">
                      {CATEGORY_LABEL[event.category]} · {event.venue}, {event.city}
                    </span>
                  </td>
                  <td>{shortDate(event.date)}</td>
                  <td>{money(event.price)}</td>
                  <td>
                    {event.capacity - event.availableSeats} / {event.capacity}
                  </td>
                  <td>
                    <div className="row-actions">
                      <button className="btn ghost small" onClick={() => startEdit(event)}>
                        Editar
                      </button>
                      <button className="btn danger small" onClick={() => remove(event)}>
                        Baja
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}

//Ordenes
function OrdersAdmin() {
  const [status, setStatus] = useState<OrderStatus | ''>('');
  const [page, setPage] = useState(1);
  const [result, setResult] = useState<Paginated<Order> | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(() => {
    api<Paginated<Order>>('/orders', { query: { scope: 'all', page, limit: 10, status } })
      .then(setResult)
      .catch((e) => setError(e.message));
  }, [page, status]);

  useEffect(load, [load]);

  const changeStatus = async (order: Order, next: OrderStatus) => {
    try {
      await api(`/orders/${order.id}`, { method: 'PATCH', body: { status: next } });
      load();
    } catch (err) {
      setError((err as Error).message);
    }
  };

  return (
    <>
      <div className="toolbar">
        <select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value as OrderStatus | '');
            setPage(1);
          }}
        >
          <option value="">Todos los estados</option>
          {ORDER_STATUSES.map((s) => (
            <option key={s} value={s}>
              {STATUS_LABEL[s]}
            </option>
          ))}
        </select>
        {result && <span className="muted">{result.meta.total} órdenes</span>}
      </div>
      <ErrorBox message={error} />
      {!result ? (
        <Loader />
      ) : (
        <div className="table-wrap card">
          <table>
            <thead>
              <tr>
                <th>Orden</th>
                <th>Cliente</th>
                <th>Boletos</th>
                <th>Total</th>
                <th>Estado</th>
                <th>Cambiar a</th>
              </tr>
            </thead>
            <tbody>
              {result.data.map((order) => (
                <tr key={order.id}>
                  <td>
                    <span className="mono">#{order.id.slice(0, 8).toUpperCase()}</span>
                    <span className="muted small block">{shortDate(order.createdAt)}</span>
                  </td>
                  <td>
                    {order.customerName}
                    <span className="muted small block">{order.customerEmail}</span>
                  </td>
                  <td>
                    {order.orderItems.map((i) => (
                      <span key={i.id} className="small block">
                        {i.quantity}× {i.eventName}
                      </span>
                    ))}
                  </td>
                  <td>{money(order.totalAmount)}</td>
                  <td>
                    <StatusBadge status={order.status} />
                  </td>
                  <td>
                    <select
                      value=""
                      onChange={(e) => changeStatus(order, e.target.value as OrderStatus)}
                    >
                      <option value="" disabled>
                        —
                      </option>
                      {ORDER_STATUSES.filter((s) => s !== 'PAID' && s !== order.status).map((s) => (
                        <option key={s} value={s}>
                          {STATUS_LABEL[s]}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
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
    </>
  );
}
