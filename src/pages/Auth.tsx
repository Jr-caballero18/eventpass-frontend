import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ErrorBox } from '../components/Feedback';

export function AuthPage({ mode }: { mode: 'login' | 'register' }) {
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from ?? '/';

  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '' });
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);

  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm({ ...form, [key]: e.target.value });

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setSending(true);
    setError(null);
    try {
      if (mode === 'login') {
        await login(form.email, form.password);
      } else {
        await register({
          name: form.name,
          email: form.email,
          password: form.password,
          ...(form.phone && { phone: form.phone }),
        });
      }
      navigate(from, { replace: true });
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSending(false);
    }
  };

  const isLogin = mode === 'login';

  return (
    <div className="auth-wrap">
      <form className="card auth-card" onSubmit={submit}>
        <h1>{isLogin ? 'Bienvenido de vuelta' : 'Crea tu cuenta'}</h1>
        <p className="muted">
          {isLogin ? 'Inicia sesión para comprar y ver tus boletos.' : 'Te mandaremos un correo de bienvenida.'}
        </p>

        {!isLogin && (
          <label>
            Nombre
            <input required minLength={2} value={form.name} onChange={set('name')} />
          </label>
        )}
        <label>
          Correo
          <input type="email" required value={form.email} onChange={set('email')} />
        </label>
        <label>
          Contraseña
          <input type="password" required value={form.password} onChange={set('password')} />
          {!isLogin && (
            <small className="muted">Mínimo 8 caracteres con mayúscula, minúscula, número y símbolo.</small>
          )}
        </label>
        {!isLogin && (
          <label>
            Teléfono <span className="muted">(opcional)</span>
            <input type="tel" placeholder="4151234567" value={form.phone} onChange={set('phone')} />
          </label>
        )}

        <ErrorBox message={error} />
        <button className="btn block" disabled={sending}>
          {sending ? 'Un momento…' : isLogin ? 'Entrar' : 'Registrarme'}
        </button>
        <p className="muted center small">
          {isLogin ? (
            <>
              ¿No tienes cuenta? <Link to="/register" state={location.state}>Regístrate</Link>
            </>
          ) : (
            <>
              ¿Ya tienes cuenta? <Link to="/login" state={location.state}>Inicia sesión</Link>
            </>
          )}
        </p>
      </form>
    </div>
  );
}
