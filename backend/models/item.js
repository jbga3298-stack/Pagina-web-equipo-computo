const db = require('../db');

// Columnas que agrega la migración 02 (opcionales: puede que aún no existan).
const OPTIONAL = ['brand', 'category', 'old_price', 'badge', 'icon'];
const EDITABLE = ['title', 'price', 'image', ...OPTIONAL];

let cache = { at: 0, cols: null };

// Columnas reales de la tabla items (se guardan 1 minuto para no consultar siempre).
async function getColumns() {
    if (!cache.cols || Date.now() - cache.at > 60_000) {
        const [rows] = await db.query('SHOW COLUMNS FROM items');
        cache = { at: Date.now(), cols: rows.map((r) => r.Field) };
    }
    return cache.cols;
}

// Solo se escriben los campos que llegaron Y que existen en la tabla.
async function usableKeys(fields) {
    const cols = await getColumns();
    return EDITABLE.filter((k) => cols.includes(k) && fields[k] !== undefined);
}

const Item = {
    async getAll() {
        const [rows] = await db.query('SELECT * FROM items ORDER BY id');
        return rows;
    },

    async getById(id) {
        const [rows] = await db.query('SELECT * FROM items WHERE id = ?', [id]);
        return rows[0] || null;
    },

    async columns() {
        return getColumns();
    },

    async create(fields) {
        const keys = await usableKeys(fields);
        const [result] = await db.execute(
            `INSERT INTO items (${keys.map((k) => `\`${k}\``).join(', ')})
             VALUES (${keys.map(() => '?').join(', ')})`,
            keys.map((k) => fields[k])
        );
        return result.insertId;
    },

    async update(id, fields) {
        const keys = await usableKeys(fields);
        if (keys.length === 0) return;
        await db.execute(
            `UPDATE items SET ${keys.map((k) => `\`${k}\` = ?`).join(', ')} WHERE id = ?`,
            [...keys.map((k) => fields[k]), id]
        );
    },

    async remove(id) {
        await db.execute('DELETE FROM items WHERE id = ?', [id]);
    },
};

module.exports = Item;
