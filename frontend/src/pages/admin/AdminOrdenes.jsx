import { useEffect, useState } from "react";
import { useAuth } from "../../auth/AuthProvider.jsx";
import { getOrdenesAdmin } from "../../api/admin.js";
import { money } from "../../utils.js";

export default function AdminOrdenes() {
  const { getAccessToken } = useAuth();
  const [texto, setTexto] = useState("");   // lo que se escribe
  const [q, setQ] = useState("");           // lo que se busca
  const [page, setPage] = useState(1);
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let activo = true;
    setError("");
    getOrdenesAdmin(getAccessToken(), { q, page })
      .then((d) => activo && setData(d))
      .catch((e) => activo && setError(e.message));
    return () => { activo = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q, page]);

  const buscar = (e) => {
    e.preventDefault();
    setPage(1);
    setQ(texto.trim());
  };

  return (
    <>
      <form className="admin__bar" onSubmit={buscar}>
        <input
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          placeholder="Buscar por correo o por número de orden"
        />
        <button className="btn btn--small">Buscar</button>
        {q && (
          <button type="button" className="abtn" onClick={() => { setTexto(""); setQ(""); setPage(1); }}>
            Limpiar
          </button>
        )}
      </form>

      {error && <p className="form__error">{error}</p>}
      {!data && !error && <p className="empty">Cargando órdenes...</p>}

      {data && data.orders.length === 0 && <p className="empty">No se encontraron órdenes.</p>}

      {data && data.orders.length > 0 && (
        <>
          <div className="admin__scroll">
            <table className="atable">
              <thead>
                <tr><th>#</th><th>Fecha</th><th>Cliente</th><th>Productos</th><th>Tipo</th><th className="num">Total</th></tr>
              </thead>
              <tbody>
                {data.orders.map((o) => (
                  <tr key={o.id}>
                    <td>#{o.id}</td>
                    <td>{new Date(o.created_at).toLocaleString("es-PE")}</td>
                    <td>{o.email}</td>
                    <td>{o.items_summary}</td>
                    <td>
                      {o.is_gift
                        ? <span className="pill pill--gift" title={o.sender_email ? `De: ${o.sender_email}` : ""}>Regalo</span>
                        : <span className="pill">Compra</span>}
                    </td>
                    <td className="num">{money(o.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="admin__pager">
            <span className="muted">{data.total} órdenes · página {data.page} de {data.pages}</span>
            <div className="admin__actions">
              <button className="abtn" disabled={page <= 1} onClick={() => setPage(page - 1)}>← Anterior</button>
              <button className="abtn" disabled={page >= data.pages} onClick={() => setPage(page + 1)}>Siguiente →</button>
            </div>
          </div>
        </>
      )}
    </>
  );
}
