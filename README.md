# EventPass · Front-end

Front-end en **React 19 + Vite + TypeScript** que consume el `client-gateway`. Sin librerías de UI: estilos propios en `src/index.css`.

## Pantallas

| Ruta | Qué hace |
|---|---|
| `/` | Cartelera con búsqueda, filtro por categoría y paginación |
| `/events/:id` | Detalle del evento, boletos disponibles y agregar al carrito |
| Carrito (panel lateral) | Cantidades (máx. 10 por evento) y **Pagar con Stripe** |
| `/login`, `/register` | Inicio de sesión y registro (con teléfono opcional) |
| `/orders` | Mis boletos, filtro por estado y botón **Pagar** para órdenes pendientes |
| `/orders/:id` | Boletos con folio y **código QR** (se desbloquean al pagar) |
| `/payment/success`, `/payment/cancel` | Regreso desde Stripe |
| `/profile` | Perfil con las columnas nuevas de auth (rol, teléfono, último acceso) |
| `/admin` | Solo ADMIN: CRUD de eventos y cambio de estado de todas las órdenes |

## Estructura

```
src/
  api/        client.ts (fetch + token), types.ts
  context/    AuthContext (sesión, verifica el token al abrir) · CartContext (localStorage)
  components/ Navbar, EventCard, CartDrawer, Protected (rutas privadas/rol), StatusBadge
  pages/      Home, EventDetail, Auth, Orders, OrderDetail, PaymentResult, Profile, Admin
```

## Instalación

```bash
npm install
cp .env.template .env      # VITE_API_URL=http://localhost:3000/api
npm run dev                # http://localhost:5173
```
