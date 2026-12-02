import { useEffect, useMemo } from "react";
import { useLocation, useSearchParams } from "react-router-dom";
import ProductCard from "./ProductCard.jsx";
import { useProductos } from "../context/ProductsContext.jsx";
import { norm } from "../utils.js";

export default function Catalogo() {
  const [params, setParams] = useSearchParams();
  const { hash } = useLocation();
  const { productos, categorias, loading, error, recargar } = useProductos();

  const cat = params.get("cat") || "Todos";
  const q = params.get("q") || "";
  const soloOfertas = params.get("ofertas") === "1";

  // scroll al catálogo cuando la URL trae #catalogo
  useEffect(() => {
    if (hash === "#catalogo") document.getElementById("catalogo")?.scrollIntoView({ behavior: "smooth" });
  }, [hash, cat, q, soloOfertas]);

  const lista = useMemo(
    () =>
      productos.filter((p) => {
        const inCat = cat === "Todos" || p.cat === cat;
        const inQuery = !q || norm(`${p.name} ${p.brand} ${p.cat}`).includes(norm(q));
        const inOfertas = !soloOfertas || (p.old && p.old > p.price);
        return inCat && inQuery && inOfertas;
      }),
    [productos, cat, q, soloOfertas]
  );

  const setCat = (c) => {
    const next = new URLSearchParams(params);
    next.delete("ofertas");
    if (c === "Todos") next.delete("cat"); else next.set("cat", c);
    setParams(next);
  };

  const titulo = soloOfertas ? "Ofertas" : cat === "Todos" ? "Todos los productos" : cat;

  return (
    <section className="container catalog" id="catalogo">
      <aside className="filters">
        <h3>Categoría</h3>
        <ul>
          {["Todos", ...categorias].map((c) => (
            <li key={c}>
              <button className={c === cat && !soloOfertas ? "active" : ""} onClick={() => setCat(c)}>{c}</button>
            </li>
          ))}
        </ul>
      </aside>

      <div className="products-wrap">
        <div className="products-head">
          <h2>{titulo}</h2>
          {!loading && !error && <span className="muted">{lista.length} resultado{lista.length === 1 ? "" : "s"}</span>}
        </div>

        {loading && <p className="empty">Cargando productos...</p>}
        {error && (
          <div className="empty">
            <p className="form__error">{error}</p>
            <button className="btn" onClick={recargar}>Reintentar</button>
          </div>
        )}

        {!loading && !error && (
          <>
            <div className="products">
              {lista.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
            </div>
            {lista.length === 0 && <p className="empty">No encontramos productos con esa búsqueda.</p>}
          </>
        )}
      </div>
    </section>
  );
}
