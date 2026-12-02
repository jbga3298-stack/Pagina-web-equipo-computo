import { request } from "./client.js";

// Todas las llamadas del panel llevan el token del administrador.
const auth = (token, options = {}) => ({
  ...options,
  headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
});
const json = (method, data) => ({ method, body: JSON.stringify(data) });

export const getStats = (token) => request("/api/admin/stats", auth(token));

export const getOrdenesAdmin = (token, { q = "", page = 1 } = {}) =>
  request(`/api/admin/orders?q=${encodeURIComponent(q)}&page=${page}`, auth(token));

export const getProductosAdmin = (token) => request("/api/admin/products", auth(token));
export const crearProducto = (token, data) => request("/api/admin/products", auth(token, json("POST", data)));
export const editarProducto = (token, id, data) => request(`/api/admin/products/${id}`, auth(token, json("PUT", data)));
export const eliminarProducto = (token, id) => request(`/api/admin/products/${id}`, auth(token, { method: "DELETE" }));

export const getUsuarios = (token) => request("/api/admin/users", auth(token));
export const cambiarRol = (token, username, role) =>
  request("/api/admin/users/role", auth(token, json("PATCH", { username, role })));
