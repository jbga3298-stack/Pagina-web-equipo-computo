import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext.jsx";
import { useFavorites } from "../context/FavoritesContext.jsx";
import { useProductos } from "../context/ProductsContext.jsx";
import { useAuth } from "../auth/AuthProvider.jsx";
import { obtenerRegalosRecibidos, marcarRegalosVistos } from "../api/ordenes.js";
import { money } from "../utils.js";
import ProductImage from "./ProductImage.jsx";

export default function Navbar() {
  const { count, bump, addItem } = useCart();
  const { favorites, count: favCount, open: favOpen, setOpen: setFavOpen, removeFavorite } = useFavorites();
  const { categorias, hayOfertas } = useProductos();
  const { isAuthenticated, getUser, openAuthModal } = useAuth();
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [catOpen, setCatOpen] = useState(false);
  const [navOpen, setNavOpen] = useState(false);
  const [bumping, setBumping] = useState(false);
  const [giftsOpen, setGiftsOpen] = useState(false);
  const [gifts, setGifts] = useState([]);
  const dropRef = useRef();

  const currentUser = getUser();
  const userEmail = (currentUser?.username || currentUser?.email || "").trim().toLowerCase();

  useEffect(() => {
    if (!bump) return;
    setBumping(true);
    const t = setTimeout(() => setBumping(false), 350);
    return () => clearTimeout(t);
  }, [bump]);

  useEffect(() => {
    const close = (e) => {
      if (dropRef.current && !dropRef.current.contains(e.target)) setCatOpen(false);
    };
    document.addEventListener("click", close);
    return () => document.removeEventListener("click", close);
  }, []);

  useEffect(() => {
    let active = true;
    async function loadGifts() {
      if (!isAuthenticated || !userEmail) {
        if (active) setGifts([]);
        return;
      }
      try {
        const list = await obtenerRegalosRecibidos(userEmail);
        if (active) setGifts(Array.isArray(list) ? list : []);
      } catch (err) {
        console.error(err);
      }
    }
    loadGifts();
    return () => {
      active = false;
    };
  }, [isAuthenticated, userEmail]);

  const unseenCount = gifts.filter((g) => !g.gift_seen).length;

  const handleOpenGifts = async () => {
    if (!isAuthenticated) {
      openAuthModal();
      return;
    }
    setGiftsOpen(true);
    if (unseenCount > 0 && userEmail) {
      try {
        await marcarRegalosVistos(userEmail);
        setGifts((prev) => prev.map((g) => ({ ...g, gift_seen: 1 })));
      } catch (err) {
        console.error(err);
      }
    }
  };

  const goCat = (cat) => {
    setCatOpen(false);
    setNavOpen(false);
    navigate(`/?cat=${encodeURIComponent(cat)}#catalogo`);
  };

  const goOfertas = () => {
    setCatOpen(false);
    setNavOpen(false);
    navigate("/?ofertas=1#catalogo");
  };

  const onSearch = (e) => {
    e.preventDefault();
    navigate(`/?q=${encodeURIComponent(search.trim())}#catalogo`);
  };

  return (
    <>
      <header className="topbar">
        <div className="container topbar__inner">
          <Link to="/" className="brand" aria-label="NEXORA inicio">
            <svg className="brand__icon" viewBox="0 0 40 40" aria-hidden="true">
              <defs>
                <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0" stopColor="#38bdf8" />
                  <stop offset="1" stopColor="#818cf8" />
                </linearGradient>
              </defs>
              <path d="M20 2 36 11v18L20 38 4 29V11z" fill="none" stroke="url(#g)" strokeWidth="2.5" />
              <path d="M13 27V13l14 14V13" fill="none" stroke="url(#g)" strokeWidth="3" strokeLinejoin="round" />
            </svg>
            <span className="brand__text">NEXORA<small>Tecnología del futuro</small></span>
          </Link>

          <form className="search" role="search" onSubmit={onSearch}>
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar en el catálogo..."
              autoComplete="off"
            />
            <button type="submit" aria-label="Buscar">
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
            </button>
          </form>

          <div className="actions">
            <button
              type="button"
              className={`login ${isAuthenticated ? "is-logged" : ""}`}
              onClick={openAuthModal}
            >
              <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
                <circle cx="12" cy="8" r="4" />
                <path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7z" />
              </svg>
              <span>{isAuthenticated ? (currentUser?.name || "Mi perfil") : "Iniciar sesión"}</span>
            </button>

            {isAuthenticated && currentUser?.role === "admin" && (
              <Link to="/admin" className="login is-logged" title="Panel de administración">
                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="3" y="3" width="7" height="9" /><rect x="14" y="3" width="7" height="5" />
                  <rect x="14" y="12" width="7" height="9" /><rect x="3" y="16" width="7" height="5" />
                </svg>
                <span>Admin</span>
              </Link>
            )}

            <button type="button" className="cart" aria-label="Regalos recibidos" onClick={handleOpenGifts}>
              <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="20 12 20 22 4 22 4 12" />
                <rect x="2" y="7" width="20" height="5" />
                <line x1="12" y1="22" x2="12" y2="7" />
                <path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z" />
                <path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z" />
              </svg>
              <span className="cart__badge">{gifts.length}</span>
            </button>

            <button type="button" className="cart" aria-label="Favoritos" onClick={() => setFavOpen(true)}>
              <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
              </svg>
              <span className="cart__badge">{favCount}</span>
            </button>

            <button className={`cart ${bumping ? "bump" : ""}`} aria-label="Carrito" onClick={() => navigate("/carrito")}>
              <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 4h2l2.4 11h10.2L20 7H6.5" /><circle cx="9" cy="19" r="1.5" /><circle cx="17" cy="19" r="1.5" /></svg>
              <span className="cart__badge">{count}</span>
            </button>
            <button className="burger" aria-label="Menú" onClick={() => setNavOpen((o) => !o)}>☰</button>
          </div>
        </div>

        <nav className={`mainnav ${navOpen ? "open" : ""}`}>
          <div className="container mainnav__inner">
            <div className={`dropdown ${catOpen ? "open" : ""}`} ref={dropRef}>
              <button className="dropdown__btn" onClick={(e) => { e.stopPropagation(); setCatOpen((o) => !o); }}>
                ☰ CATEGORÍAS <span className="chev">▾</span>
              </button>
              <ul className="dropdown__menu">
                {categorias.map((cat) => (
                  <li key={cat}>
                    <a href="#catalogo" onClick={(e) => { e.preventDefault(); goCat(cat); }}>{cat}</a>
                  </li>
                ))}
                {hayOfertas && (
                  <li>
                    <a href="#catalogo" className="hot" onClick={(e) => { e.preventDefault(); goOfertas(); }}>⚡ Ofertas Nexo</a>
                  </li>
                )}
              </ul>
            </div>
            <a href="#catalogo" onClick={(e) => { e.preventDefault(); goCat("Laptops"); }}>LAPTOPS <span className="chev">▾</span></a>
            <a href="#marcas">MARCAS <span className="chev">▾</span></a>
            <a href="#catalogo" onClick={(e) => { e.preventDefault(); goCat("Todos"); }}>MÁS VENDIDOS <span className="chev">▾</span></a>
            <a href="#terminos">TÉRMINOS</a>
            <a href="#pagos">MEDIOS DE PAGO</a>
            <a href="#ubicanos">UBÍCANOS</a>
          </div>
        </nav>
      </header>

      {giftsOpen && (
        <div className="fav-drawer__backdrop" onClick={() => setGiftsOpen(false)}>
          <aside className="fav-drawer" onClick={(e) => e.stopPropagation()}>
            <div className="fav-drawer__header">
              <h3>Regalos recibidos ({gifts.length})</h3>
              <button type="button" className="fav-drawer__close" onClick={() => setGiftsOpen(false)}>✕</button>
            </div>

            <div className="fav-drawer__list">
              {gifts.length === 0 ? (
                <p className="fav-drawer__empty">Aún no has recibido regalos en tu cuenta.</p>
              ) : (
                gifts.map((gift) => (
                  <div key={gift.id} className="fav-drawer__item">
                    <div className="fav-drawer__info">
                      <p className="fav-drawer__title">
                        🎁 Regalo de: <strong>{gift.sender_email || "Un usuario de NEXORA"}</strong>
                      </p>
                      <span className="fav-drawer__price">
                        {gift.items_summary || `Orden #${gift.id}`} — {money(gift.total || 0)}
                      </span>
                      <p className="muted" style={{ marginTop: "6px" }}>
                        Listo para recojo en tienda presentando tu correo.
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </aside>
        </div>
      )}

      {favOpen && (
        <div className="fav-drawer__backdrop" onClick={() => setFavOpen(false)}>
          <aside className="fav-drawer" onClick={(e) => e.stopPropagation()}>
            <div className="fav-drawer__header">
              <h3>Mis Favoritos ({favCount})</h3>
              <button type="button" className="fav-drawer__close" onClick={() => setFavOpen(false)}>✕</button>
            </div>

            <div className="fav-drawer__list">
              {favorites.length === 0 ? (
                <p className="fav-drawer__empty">No tienes productos en favoritos.</p>
              ) : (
                favorites.map((fav) => (
                  <div key={fav.id} className="fav-drawer__item">
                    <div className="fav-drawer__img">
                      <ProductImage product={fav} />
                    </div>
                    <div className="fav-drawer__info">
                      <p className="fav-drawer__title">{fav.name}</p>
                      <span className="fav-drawer__price">{money(fav.price)}</span>
                      <div className="fav-drawer__actions">
                        <button type="button" className="fav-drawer__add" onClick={() => addItem(fav)}>
                          Agregar al carrito
                        </button>
                        <button type="button" className="fav-drawer__del" onClick={() => removeFavorite(fav.id)}>
                          Quitar
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </aside>
        </div>
      )}
    </>
  );
}