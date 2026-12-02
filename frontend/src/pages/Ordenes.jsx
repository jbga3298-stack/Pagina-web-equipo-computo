import { useEffect, useState } from "react";
import { getOrdenesPorEmail } from "../api/ordenes.js";
import { imageUrl } from "../api/client.js";
import ProductImage from "../components/ProductImage.jsx";
import { money } from "../utils.js";

export default function Ordenes() {
  const [email, setEmail] = useState(localStorage.getItem("nexora_email") || "");
  const [ordenes, setOrdenes] = useState(null); // null = aún no se ha buscado
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const buscar = async (correo) => {
    setLoading(true);
    setError("");
    try {
      const data = await getOrdenesPorEmail(correo.trim());
      localStorage.setItem("nexora_email", correo.trim().toLowerCase());
      setOrdenes(data);
    } catch (err) {
      setOrdenes(null);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Si ya compró antes, se cargan sus órdenes automáticamente
  useEffect(() => {
    if (email) buscar(email);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onSubmit = (e) => {
    e.preventDefault();
    buscar(email);
  };

  return (
    <section className="container page">
      <h2 className="page__title">Mis órdenes</h2>

      <form className="searchorders" onSubmit={onSubmit}>
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Correo con el que compraste" required />
        <button className="btn" disabled={loading}>{loading ? "Buscando..." : "Buscar"}</button>
      </form>

      {error && <p className="form__error">{error}</p>}
      {ordenes && ordenes.length === 0 && <p className="empty">No hay órdenes con ese correo.</p>}

      <ul className="orders">
        {(ordenes || []).map((o) => (
          <li key={o.id} className="order">
            <div className="order__head">
              <strong>Orden #{o.id}</strong>
              <span className="muted">{o.created_at ? new Date(o.created_at).toLocaleString("es-PE") : ""}</span>
              <strong className="order__total">{money(o.total)}</strong>
            </div>
            <ul className="order__items">
              {o.items.map((it) => (
                <li key={it.id}>
                  <div className="order__img">
                    <ProductImage product={{ name: it.title || "Producto", image: it.image ? imageUrl(it.image) : null, icon: "chip" }} />
                  </div>
                  <span>{it.qty} × {it.title || `Producto #${it.id}`}</span>
                  <span>{money(it.price * it.qty)}</span>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </section>
  );
}
