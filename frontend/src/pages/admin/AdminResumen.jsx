import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../auth/AuthProvider.jsx";
import { getStats } from "../../api/admin.js";
import { money } from "../../utils.js";

const fechaCorta = (iso) => {
  const [, m, d] = iso.split("-");
  return `${d}/${m}`;
};

function Kpi({ label, value, sub }) {
  return (
    <div className="kpi">
      <div className="kpi__label">{label}</div>
      <div className="kpi__value">{value}</div>
      {sub && <div className="kpi__sub">{sub}</div>}
    </div>
  );
}

export default function AdminResumen() {
  const { getAccessToken } = useAuth();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    getStats(getAccessToken()).then(setData).catch((e) => setError(e.message));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (error) return <p className="form__error">{error}</p>;
  if (!data) return <p className="empty">Cargando resumen...</p>;

  const { totales: t, ventasPorDia, topProductos, ordenesRecientes } = data;

  // Comparación de los últimos 30 días contra los 30 anteriores
  let tendencia = <span className="muted">Sin periodo anterior para comparar</span>;
  if (t.ventasPrev30 > 0) {
    const pct = ((t.ventas30 - t.ventasPrev30) / t.ventasPrev30) * 100;
    tendencia = (
      <span className={pct >= 0 ? "up" : "down"}>
        {pct >= 0 ? "▲" : "▼"} {Math.abs(pct).toFixed(0)}% vs. 30 días previos
      </span>
    );
  }

  const maxDia = Math.max(...ventasPorDia.map((d) => d.total), 0);
  const maxUnidades = Math.max(...topProductos.map((p) => p.unidades), 1);

  return (
    <>
      <div className="kpis">
        <Kpi label="Ventas totales" value={money(t.ventas)} />
        <Kpi label="Ventas 30 días" value={money(t.ventas30)} sub={tendencia} />
        <Kpi label="Órdenes" value={t.ordenes} sub={<span className="muted">Ticket promedio {money(t.ticketPromedio)}</span>} />
        <Kpi label="Usuarios" value={t.usuarios} />
        <Kpi label="Productos" value={t.productos} />
      </div>

      <div className="admin__grid">
        <div className="apanel">
          <h3>Ventas de los últimos 14 días</h3>
          {maxDia === 0 ? (
            <p className="empty">Aún no hay ventas en este periodo.</p>
          ) : (
            <>
              <div className="chart" role="img" aria-label="Gráfico de ventas por día">
                {ventasPorDia.map((d) => (
                  <div className="chart__col" key={d.fecha} title={`${fechaCorta(d.fecha)}: ${money(d.total)} (${d.ordenes} órdenes)`}>
                    <div className="chart__wrap">
                      <div
                        className={`chart__bar ${d.total === 0 ? "chart__bar--zero" : ""}`}
                        style={{ height: `${Math.max((d.total / maxDia) * 100, 2)}%` }}
                      />
                    </div>
                    <span className="chart__x">{fechaCorta(d.fecha)}</span>
                  </div>
                ))}
              </div>
              <p className="muted chart__max">Día más alto: {money(maxDia)}</p>
            </>
          )}
        </div>

        <div className="apanel">
          <h3>Más vendidos</h3>
          {topProductos.length === 0 ? (
            <p className="empty">Sin ventas todavía.</p>
          ) : (
            <ul className="toplist">
              {topProductos.map((p) => (
                <li key={p.id}>
                  <div className="toplist__row">
                    <span>{p.title}</span>
                    <strong>{p.unidades} u.</strong>
                  </div>
                  <div className="toplist__bar"><span style={{ width: `${(p.unidades / maxUnidades) * 100}%` }} /></div>
                  <small className="muted">{money(p.ingresos)} en ingresos</small>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="apanel">
        <div className="apanel__head">
          <h3>Órdenes recientes</h3>
          <Link to="/admin/ordenes" className="abtn">Ver todas</Link>
        </div>
        {ordenesRecientes.length === 0 ? (
          <p className="empty">Aún no hay órdenes.</p>
        ) : (
          <div className="admin__scroll">
            <table className="atable">
              <thead>
                <tr><th>#</th><th>Fecha</th><th>Cliente</th><th>Productos</th><th className="num">Total</th></tr>
              </thead>
              <tbody>
                {ordenesRecientes.map((o) => (
                  <tr key={o.id}>
                    <td>#{o.id}</td>
                    <td>{new Date(o.created_at).toLocaleString("es-PE")}</td>
                    <td>{o.email}</td>
                    <td>{o.items_summary}</td>
                    <td className="num">{money(o.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}
