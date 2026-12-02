import { NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../../auth/AuthProvider.jsx";

const TABS = [
  { to: "/admin", label: "Resumen", end: true },
  { to: "/admin/ordenes", label: "Órdenes" },
  { to: "/admin/productos", label: "Productos" },
  { to: "/admin/usuarios", label: "Usuarios" },
];

export default function AdminLayout() {
  const { getUser } = useAuth();

  return (
    <section className="container admin">
      <header className="admin__head">
        <div>
          <span className="tag tag--violet">PANEL</span>
          <h2 className="page__title">Administración</h2>
        </div>
        <p className="muted">Sesión de {getUser()?.name || "administrador"}</p>
      </header>

      <nav className="admin__tabs" aria-label="Secciones del panel">
        {TABS.map((t) => (
          <NavLink key={t.to} to={t.to} end={t.end}>{t.label}</NavLink>
        ))}
      </nav>

      <Outlet />
    </section>
  );
}
