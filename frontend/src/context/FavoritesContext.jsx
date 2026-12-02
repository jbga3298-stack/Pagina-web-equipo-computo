import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { useCart } from "./CartContext.jsx";
import { useAuth } from "../auth/AuthProvider.jsx";
import { fetchUserFavorites, toggleUserFavorite } from "../api/favoritos.js";

const FavoritesContext = createContext(null);
const STORAGE_KEY = "nexora_favorites_v1";

function loadGuestFavorites() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

export function FavoritesProvider({ children }) {
  const [favorites, setFavorites] = useState(loadGuestFavorites);
  const [open, setOpen] = useState(false);
  const { showToast } = useCart();
  const { isAuthenticated, getAccessToken, getUser } = useAuth();

  const currentUser = getUser();

  useEffect(() => {
    let cancelled = false;

    async function syncFavorites() {
      if (isAuthenticated) {
        const token = getAccessToken();
        if (!token) return;
        try {
          const dbFavorites = await fetchUserFavorites(token);
          if (!cancelled) setFavorites(dbFavorites);
        } catch (err) {
          console.error(err);
        }
      } else {
        setFavorites(loadGuestFavorites());
      }
    }

    syncFavorites();
    return () => {
      cancelled = true;
    };
  }, [isAuthenticated, currentUser?.id]);

  useEffect(() => {
    if (!isAuthenticated) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(favorites));
    }
  }, [favorites, isAuthenticated]);

  const toggleFavorite = async (product) => {
    const exists = favorites.some((i) => i.id === product.id);

    setFavorites((prev) =>
      exists ? prev.filter((i) => i.id !== product.id) : [product, ...prev]
    );

    showToast(
      exists
        ? `${product.name} eliminado de favoritos`
        : `${product.name} agregado a favoritos`
    );

    if (isAuthenticated) {
      try {
        const token = getAccessToken();
        await toggleUserFavorite(token, product.id);
      } catch (err) {
        console.error(err);
        setFavorites((prev) =>
          exists ? [product, ...prev] : prev.filter((i) => i.id !== product.id)
        );
        showToast("No se pudo guardar el favorito en el servidor");
      }
    }
  };

  const removeFavorite = async (id) => {
    const target = favorites.find((i) => i.id === id);
    if (target) {
      await toggleFavorite(target);
    }
  };

  const isFavorite = (id) => favorites.some((i) => i.id === id);

  const count = useMemo(() => favorites.length, [favorites]);

  const value = {
    favorites,
    count,
    open,
    setOpen,
    toggleFavorite,
    removeFavorite,
    isFavorite,
  };

  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>;
}

export const useFavorites = () => useContext(FavoritesContext);