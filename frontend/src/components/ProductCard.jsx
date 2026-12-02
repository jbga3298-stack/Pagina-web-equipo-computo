import ProductImage from "./ProductImage.jsx";
import { useCart } from "../context/CartContext.jsx";
import { useFavorites } from "../context/FavoritesContext.jsx";
import { money } from "../utils.js";

export default function ProductCard({ product, index = 0 }) {
  const { addItem } = useCart();
  const { toggleFavorite, isFavorite } = useFavorites();
  const active = isFavorite(product.id);

  return (
    <article className="card" style={{ animationDelay: `${index * 40}ms` }}>
      {product.badge && <span className="card__badge">{product.badge}</span>}
      <button
        type="button"
        className={`card__fav ${active ? "active" : ""}`}
        aria-label="Agregar a favoritos"
        onClick={() => toggleFavorite(product)}
      >
        <svg
          viewBox="0 0 24 24"
          width="18"
          height="18"
          fill={active ? "currentColor" : "none"}
          stroke="currentColor"
          strokeWidth="2"
        >
          <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
        </svg>
      </button>
      <div className="card__img"><ProductImage product={product} /></div>
      {product.brand && <span className="card__brand">{product.brand}</span>}
      <h3 className="card__name">{product.name}</h3>
      <div className="card__price">
        {product.old && product.old > product.price && <span className="card__old">{money(product.old)}</span>}
        {money(product.price)}
      </div>
      <button className="btn" onClick={() => addItem(product)}>Agregar al carrito</button>
    </article>
  );
}