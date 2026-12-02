import { request, imageUrl } from "./client.js";

// Convierte un producto de la API (title, price, image, ...) al formato que usa el front.
// Las columnas brand, category, old_price, badge e icon son opcionales.
const aProducto = (it) => ({
  id: it.id,
  name: it.title,
  price: Number(it.price),
  old: it.old_price ? Number(it.old_price) : null,
  brand: it.brand || "",
  cat: it.category || "Productos",
  badge: it.badge || "",
  image: it.image ? imageUrl(it.image) : null,
  icon: it.icon || "chip",
});

export async function getProductos() {
  const data = await request("/items");
  return data.map(aProducto);
}
