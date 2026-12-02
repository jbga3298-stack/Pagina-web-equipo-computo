import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { getProductos } from "../api/productos.js";

const ProductsContext = createContext(null);

export function ProductsProvider({ children }) {
  const [productos, setProductos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const cargar = useCallback(() => {
    setLoading(true);
    setError("");
    getProductos()
      .then(setProductos)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => { cargar(); }, [cargar]);

  const categorias = useMemo(() => [...new Set(productos.map((p) => p.cat))], [productos]);
  const hayOfertas = useMemo(() => productos.some((p) => p.old && p.old > p.price), [productos]);

  const value = { productos, categorias, hayOfertas, loading, error, recargar: cargar };
  return <ProductsContext.Provider value={value}>{children}</ProductsContext.Provider>;
}

export const useProductos = () => useContext(ProductsContext);
