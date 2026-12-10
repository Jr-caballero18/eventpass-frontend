import { useEffect, useState } from 'react';
import { api } from '../api/client';
import { CATEGORIES } from '../api/types';
import type { Category, EventItem, Paginated } from '../api/types';
import { EventCard } from '../components/EventCard';
import { ErrorBox, Loader } from '../components/Feedback';
import { CATEGORY_LABEL } from '../utils/format';

const LIMIT = 6;

export function Home() {
  const [category, setCategory] = useState<Category | ''>('');
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState(''); // busqueda aplicada (con debounce)
  const [page, setPage] = useState(1);
  const [result, setResult] = useState<Paginated<EventItem> | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Espera 350 ms después de teclear antes de consultar
  useEffect(() => {
    const t = setTimeout(() => {
      setQuery(search.trim());
      setPage(1);
    }, 350);
    return () => clearTimeout(t);
  }, [search]);

  useEffect(() => {
    setError(null);
    api<Paginated<EventItem>>('/events', {
      query: { page, limit: LIMIT, category, search: query },
    })
      .then(setResult)
      .catch((e) => setError(e.message));
  }, [page, category, query]);

  return (
    <>
      <section className="hero">
        <p className="eyebrow">Boletos para lo que viene</p>
        <h1>
          Vive el evento.
          <br />
          <span>Olvida la fila.</span>
        </h1>
        <p className="hero-sub">
          Conciertos, teatro, deportes y conferencias del Bajío. Compra en segundos, paga con
          Stripe y recibe tus boletos con QR en tu correo.
        </p>
      </section>

      <section className="filters">
        <input
          className="search"
          placeholder="Buscar por evento, recinto o ciudad…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <div className="chips">
          <button
            className={`chip ${category === '' ? 'active' : ''}`}
            onClick={() => {
              setCategory('');
              setPage(1);
            }}
          >
            Todos
          </button>
          {CATEGORIES.map((c) => (
            <button
              key={c}
              className={`chip ${category === c ? 'active' : ''}`}
              onClick={() => {
                setCategory(c);
                setPage(1);
              }}
            >
              {CATEGORY_LABEL[c]}
            </button>
          ))}
        </div>
      </section>

      <ErrorBox message={error} />
      {!result && !error && <Loader />}

      {result && result.data.length === 0 && (
        <p className="muted empty">No encontramos eventos con esos filtros.</p>
      )}

      <section className="grid">
        {result?.data.map((event) => <EventCard key={event.id} event={event} />)}
      </section>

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
