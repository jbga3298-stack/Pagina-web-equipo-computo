import { useState } from "react";
import ProductIcon from "./ProductIcon.jsx";

// Muestra la foto del producto; si no tiene (o no carga), muestra su ícono.
export default function ProductImage({ product }) {
  const [failed, setFailed] = useState(false);
  if (product.image && !failed) {
    return <img src={product.image} alt={product.name} loading="lazy" onError={() => setFailed(true)} />;
  }
  return <ProductIcon name={product.icon || "chip"} />;
}
