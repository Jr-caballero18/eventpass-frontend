import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export function Navbar() {
  const { user, logout } = useAuth();
  const { totalItems, setOpen } = useCart();
  const navigate = useNavigate();

  return (
    <header className="nav">
      <Link to="/" className="brand">
        <span className="brand-mark">◢</span>EVENTPASS
      </Link>

      <nav className="nav-links">
        <NavLink to="/" end>
          Cartelera
        </NavLink>
        {user && <NavLink to="/orders">Mis boletos</NavLink>}
        {user?.role === 'ADMIN' && <NavLink to="/admin">Admin</NavLink>}
      </nav>

      <div className="nav-actions">
        <button className="cart-btn" onClick={() => setOpen(true)} aria-label="Abrir carrito">
          Carrito
          {totalItems > 0 && <span className="cart-count">{totalItems}</span>}
        </button>
        {user ? (
          <>
            <Link to="/profile" className="user-chip" title="Mi perfil">
              <span className="avatar">{user.name.charAt(0).toUpperCase()}</span>
              <span className="user-name">{user.name.split(' ')[0]}</span>
            </Link>
            <button
              className="btn ghost small"
              onClick={() => {
                logout();
                navigate('/');
              }}
            >
              Salir
            </button>
          </>
        ) : (
          <Link to="/login" className="btn small">
            Iniciar sesión
          </Link>
        )}
      </div>
    </header>
  );
}
