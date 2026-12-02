import { useEffect, useMemo, useState } from "react";
import { useAuth } from "../../auth/AuthProvider.jsx";
import { useProductos } from "../../context/ProductsContext.jsx";
import {
  getProductosAdmin, crearProducto, editarProducto, eliminarProducto,
} from "../../api/admin.js";
import { imageUrl } from "../../api/client.js";
import ProductImage from "../../components/ProductImage.jsx";
import { money, norm } from "../../utils.js";

const ICONOS = ["laptop", "tower", "chip", "keyboard", "mouse", "headset", "monitor", "bag", "router", "printer", "disk", "cam", "usb", "chair"];

const VACIO = { title: "", price: "", old_price: "", brand: "", category: "", badge: "", icon: "chip", image: "" };

// Del formulario (todo texto) a lo que espera la API
function aPayload(f) {
  const num = (v) => (String(v).trim() === "" ? null : Number(String(v).replace(",", ".")));
  return {
    title: f.title,
    price: num(f.price),
    old_price: num(f.old_price),
    brand: f.brand,
    category: f.category,
    badge: f.badge,
    icon: f.icon,
    image: f.image.trim(),
  };
}

// De un producto de la base al formulario
const aForm = (p) => ({
  title: p.title ?? "",
  price: p.price ?? "",
  old_price: p.old_price ?? "",
  brand: p.brand ?? "",
  category: p.category ?? "",
  badge: p.badge ?? "",
  icon: p.icon || "chip",
  image: p.image ?? "",
});

export default function AdminProductos() {
  const { getAccessToken } = useAuth();
  const { recargar } = useProductos(); // para que la tienda se actualice sola
  const [productos, setProductos] = useState(null);
  const [columnas, setColumnas] = useState([]);
  const [form, setForm] = useState(null);        // null = cerrado
  const [editId, setEditId] = useState(null);    // null = producto nuevo
  const [guardando, setGuardando] = useState(false);
  const [filtro, setFiltro] = useState("");
  const [error, setError] = useState("");
  const [aviso, setAviso] = useState("");

  const cargar = () =>
    getProductosAdmin(getAccessToken())
      .then(({ products, columns }) => { setProductos(products); setColumnas(columns); })
      .catch((e) => setError(e.message));

  useEffect(() => {
    cargar();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const tiene = (col) => columnas.includes(col);
  const categorias = useMemo(
    () => [...new Set((productos || []).map((p) => p.category).filter(Boolean))],
    [productos]
  );

  const visibles = (productos || []).filter((p) => {
    if (!filtro.trim()) return true;
    const t = norm(filtro);
    return norm(p.title).includes(t) || norm(p.category || "").includes(t) || norm(p.brand || "").includes(t);
  });

  const nuevo = () => { setEditId(null); setForm({ ...VACIO }); setError(""); setAviso(""); };
  const editar = (p) => { setEditId(p.id); setForm(aForm(p)); setError(""); setAviso(""); window.scrollTo({ top: 0, behavior: "smooth" }); };
  const cerrar = () => { setForm(null); setEditId(null); };
  const set = (campo) => (e) => setForm({ ...form, [campo]: e.target.value });

  const guardar = async (e) => {
    e.preventDefault();
    setGuardando(true);
    setError("");
    try {
      const data = aPayload(form);
      if (editId) await editarProducto(getAccessToken(), editId, data);
      else await crearProducto(getAccessToken(), data);
      setAviso(editId ? "Producto actualizado." : "Producto creado.");
      cerrar();
      await cargar();
      recargar();
    } catch (err) {
      setError(err.message);
    } finally {
      setGuardando(false);
    }
  };

  const borrar = async (p) => {
    if (!window.confirm(`¿Eliminar "${p.title}"? Esta acción no se puede deshacer.`)) return;
    setError("");
    setAviso("");
    try {
      await eliminarProducto(getAccessToken(), p.id);
      setAviso("Producto eliminado.");
      await cargar();
      recargar();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <>
      <div className="admin__bar">
        <input value={filtro} onChange={(e) => setFiltro(e.target.value)} placeholder="Filtrar por nombre, marca o categoría" />
        <button className="btn btn--small" onClick={nuevo}>+ Nuevo producto</button>
      </div>

      {error && <p className="form__error">{error}</p>}
      {aviso && <p className="admin__notice">{aviso}</p>}

      {form && (
        <form className="apanel aform" onSubmit={guardar}>
          <h3 className="aform__wide">{editId ? `Editar producto #${editId}` : "Nuevo producto"}</h3>

          <label className="aform__wide">Nombre
            <input value={form.title} onChange={set("title")} maxLength={100} required />
          </label>
          <label>Precio (S/)
            <input value={form.price} onChange={set("price")} inputMode="decimal" placeholder="0.00" required />
          </label>
          {tiene("old_price") && (
            <label>Precio anterior (opcional)
              <input value={form.old_price} onChange={set("old_price")} inputMode="decimal" placeholder="Para mostrar oferta" />
            </label>
          )}
          {tiene("brand") && (
            <label>Marca
              <input value={form.brand} onChange={set("brand")} maxLength={50} />
            </label>
          )}
          {tiene("category") && (
            <label>Categoría
              <input value={form.category} onChange={set("category")} maxLength={50} list="categorias-admin" />
              <datalist id="categorias-admin">
                {categorias.map((c) => <option key={c} value={c} />)}
              </datalist>
            </label>
          )}
          {tiene("badge") && (
            <label>Etiqueta (opcional)
              <input value={form.badge} onChange={set("badge")} maxLength={30} placeholder="Ej. -30%, OFERTA" />
            </label>
          )}
          {tiene("icon") && (
            <label>Ícono (si no hay foto)
              <select value={form.icon} onChange={set("icon")}>
                {ICONOS.map((i) => <option key={i} value={i}>{i}</option>)}
              </select>
            </label>
          )}
          <label>Foto (opcional)
            <input value={form.image} onChange={set("image")} placeholder="teclado.jpg (archivo en backend/img)" />
          </label>

          <div className="aform__actions">
            <button className="btn btn--small" disabled={guardando}>{guardando ? "Guardando..." : "Guardar"}</button>
            <button type="button" className="abtn" onClick={cerrar}>Cancelar</button>
          </div>
        </form>
      )}

      {!productos && !error && <p className="empty">Cargando productos...</p>}

      {productos && (
        <div className="admin__scroll">
          <table className="atable">
            <thead>
              <tr><th></th><th>Producto</th>{tiene("category") && <th>Categoría</th>}<th className="num">Precio</th><th></th></tr>
            </thead>
            <tbody>
              {visibles.map((p) => (
                <tr key={p.id}>
                  <td>
                    <div className="thumb">
                      <ProductImage product={{ name: p.title, image: p.image ? imageUrl(p.image) : null, icon: p.icon }} />
                    </div>
                  </td>
                  <td>
                    <strong>{p.title}</strong>
                    {p.brand && <div className="muted">{p.brand}</div>}
                  </td>
                  {tiene("category") && <td>{p.category || "—"}</td>}
                  <td className="num">
                    {money(p.price)}
                    {p.old_price && Number(p.old_price) > Number(p.price) && <div className="muted"><s>{money(p.old_price)}</s></div>}
                  </td>
                  <td className="num">
                    <div className="admin__actions">
                      <button className="abtn" onClick={() => editar(p)}>Editar</button>
                      <button className="abtn abtn--danger" onClick={() => borrar(p)}>Eliminar</button>
                    </div>
                  </td>
                </tr>
              ))}
              {visibles.length === 0 && (
                <tr><td colSpan={5} className="empty">No hay productos que coincidan.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
