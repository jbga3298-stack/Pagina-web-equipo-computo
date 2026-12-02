const buildOrderLines = require('./buildOrderLines');

// Devuelve el total del carrito en CENTAVOS (es lo que espera Stripe).
module.exports = async (items) => (await buildOrderLines(items)).totalCents;
