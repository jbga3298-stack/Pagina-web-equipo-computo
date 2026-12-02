# NEXORA – Front (React + Vite)

```bash
npm install
npm run dev
```
Variables en `.env`: `VITE_API_URL` (backend) y `VITE_STRIPE_PK` (clave pública de Stripe).
Requiere el backend encendido (ver README de la carpeta principal).

```
src/
├── api/          client.js, productos.js, pagos.js, ordenes.js  (conexión con el backend)
├── components/   Navbar, Hero, Catalogo, ProductCard, ProductImage, ...
├── context/      CartContext (carrito), ProductsContext (catálogo desde la API)
└── pages/        Inicio, Carrito, Checkout (Stripe), Ordenes
```
