import { request } from "./client.js";

// Guarda la orden tras el pago.  { email, paymentIntentId, items: [{ id, qty }], isGift, senderEmail }
export const crearOrden = (orden) =>
  request("/order", { method: "POST", body: JSON.stringify(orden) });

// Órdenes de un cliente (con su detalle)
export const getOrdenesPorEmail = (email) =>
  request(`/order?email=${encodeURIComponent(email)}`);

// Regalos recibidos por correo
export const obtenerRegalosRecibidos = (email) =>
  request(`/order/gifts?email=${encodeURIComponent(email)}`);

// Marcar regalos como vistos
export const marcarRegalosVistos = (email) =>
  request("/order/gifts/seen", {
    method: "PATCH",
    body: JSON.stringify({ email }),
  });
