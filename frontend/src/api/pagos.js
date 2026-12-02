import { request } from "./client.js";

// Pide al backend iniciar el pago. El monto lo calcula el servidor con los precios de la BD.
// items: [{ id, qty }]  →  { clientSecret, paymentIntentId }
export const crearPaymentIntent = (items) =>
  request("/create-payment-intent", { method: "POST", body: JSON.stringify({ items }) });
