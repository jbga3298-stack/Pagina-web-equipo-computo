import { Link } from "react-router-dom";
import ProductImage from "../components/ProductImage.jsx";
import { useCart } from "../context/CartContext.jsx";
import { money } from "../utils.js";

export default function Carrito() {
  const { items, total, setQty, removeItem, clearCart } = useCart();

  if (items.length === 0) {
    return (
      <section className="container page">
        <h2 className="page__title">Tu carrito</h2>
        <p className="empty">Tu carrito está vacío.</p>
        <Link to="/#catalogo" className="btn">Ver catálogo</Link>
      </section>
    );
  }

  return (
    <section className="container page">
      <h2 className="page__title">Tu carrito</h2>
      <div className="cartpage">
        <ul className="cartlist">
          {items.map((i) => (
            <li key={i.id} className="cartitem">
              <div className="cartitem__img"><ProductImage product={i} /></div>
              <div className="cartitem__info">
                {i.brand && <span className="card__brand">{i.brand}</span>}
                <h3>{i.name}</h3>
                <span className="muted">{money(i.price)} c/u</span>
              </div>
              <div className="qty">
                <button onClick={() => setQty(i.id, i.qty - 1)} aria-label="Quitar uno">−</button>
                <span>{i.qty}</span>
                <button onClick={() => setQty(i.id, i.qty + 1)} aria-label="Agregar uno">+</button>
              </div>
              <strong className="cartitem__sub">{money(i.price * i.qty)}</strong>
              <button className="remove" onClick={() => removeItem(i.id)} aria-label="Eliminar">✕</button>
            </li>
          ))}
        </ul>

        <aside className="summary">
          <h3>Resumen</h3>
          <div className="summary__row"><span>Subtotal</span><span>{money(total)}</span></div>
          <div className="summary__row"><span>Envío</span><span>Por calcular</span></div>
          <div className="summary__row summary__total"><span>Total</span><span>{money(total)}</span></div>
          <Link to="/checkout" className="btn">Ir a pagar</Link>
          <button className="linkbtn" onClick={clearCart}>Vaciar carrito</button>
        </aside>
      </div>
    </section>
  );
}
