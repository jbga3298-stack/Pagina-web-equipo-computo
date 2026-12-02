const db = require('../db');
const HttpError = require('../utils/httpError');
const { toInt } = require('../utils/validators');

const MAX_LINES = 50;
const MAX_QTY = 99;

// Valida el carrito que llega del front y junta productos repetidos.
function normalizeItems(items) {
    if (!Array.isArray(items) || items.length === 0) {
        throw new HttpError(400, 'El carrito está vacío o tiene un formato inválido');
    }
    if (items.length > MAX_LINES) {
        throw new HttpError(400, `El carrito no puede tener más de ${MAX_LINES} productos distintos`);
    }

    const merged = new Map();
    for (const raw of items) {
        const id = toInt(raw?.id);
        const qty = toInt(raw?.qty);
        if (!(id > 0)) throw new HttpError(400, 'Producto inválido en el carrito');
        if (!(qty >= 1)) throw new HttpError(400, `Cantidad inválida para el producto ${id}`);
        merged.set(id, (merged.get(id) || 0) + qty);
    }

    for (const [id, qty] of merged) {
        if (qty > MAX_QTY) throw new HttpError(400, `Máximo ${MAX_QTY} unidades por producto (producto ${id})`);
    }
    return merged;
}

// Lee los precios REALES de la base de datos (nunca confía en el precio que manda el front)
// y calcula todo en centavos para evitar errores de decimales.
async function buildOrderLines(items) {
    const wanted = normalizeItems(items);
    const [rows] = await db.query('SELECT id, price FROM items WHERE id IN (?)', [[...wanted.keys()]]);
    const priceCentsById = new Map(rows.map((r) => [r.id, Math.round(Number(r.price) * 100)]));

    const lines = [];
    let totalCents = 0;
    for (const [id, qty] of wanted) {
        if (!priceCentsById.has(id)) throw new HttpError(404, `El producto ${id} no existe`);
        const priceCents = priceCentsById.get(id);
        lines.push({ id, qty, priceCents });
        totalCents += priceCents * qty;
    }
    return { lines, totalCents };
}

module.exports = buildOrderLines;
