const db = require('../db');

const toDecimal = (cents) => (cents / 100).toFixed(2);

async function attachItems(orders) {
    if (orders.length === 0) return [];

    const [rows] = await db.query(
        `SELECT oi.order_id, oi.product_id AS id, oi.qty, i.title, i.image, i.price
         FROM order_items oi
         LEFT JOIN items i ON i.id = oi.product_id
         WHERE oi.order_id IN (?)
         ORDER BY oi.id`,
        [orders.map((o) => o.id)]
    );

    return orders.map((o) => {
        const mappedItems = rows
            .filter((r) => r.order_id === o.id)
            .map((r) => ({
                id: r.id,
                title: r.title,
                image: r.image,
                qty: r.qty,
                price: Number(r.price || 0),
            }));

        return {
            id: o.id,
            email: o.email,
            total: Number(o.total),
            is_gift: Boolean(o.is_gift),
            sender_email: o.sender_email || null,
            gift_seen: Boolean(o.gift_seen),
            items_summary: mappedItems.map((it) => `${it.qty} × ${it.title || `Producto #${it.id}`}`).join(', '),
            created_at: o.created_at,
            items: mappedItems,
        };
    });
}

const Order = {
    async create({ email, lines, totalCents, paymentIntentId = null, isGift = false, senderEmail = null }) {
        const conn = await db.getConnection();
        try {
            await conn.beginTransaction();

            const normalizedSender = isGift && senderEmail ? senderEmail : null;
            const [result] = await conn.execute(
                `INSERT INTO orders (email, total, payment_intent_id, is_gift, sender_email, gift_seen, created_at)
                 VALUES (?, ?, ?, ?, ?, 0, NOW())`,
                [email, toDecimal(totalCents), paymentIntentId, isGift ? 1 : 0, normalizedSender]
            );
            const orderId = result.insertId;

            const values = lines.map((l) => [orderId, l.id, l.qty]);
            await conn.query(
                'INSERT INTO order_items (order_id, product_id, qty) VALUES ?',
                [values]
            );

            await conn.commit();
            return orderId;
        } catch (err) {
            await conn.rollback();
            throw err;
        } finally {
            conn.release();
        }
    },

    async findByEmail(email) {
        const [orders] = await db.query(
            `SELECT id, email, total, is_gift, sender_email, gift_seen, created_at
             FROM orders
             WHERE email = ?
             ORDER BY created_at DESC, id DESC`,
            [email]
        );
        return attachItems(orders);
    },

    async findGiftsByEmail(email) {
        const [orders] = await db.query(
            `SELECT id, email, total, is_gift, sender_email, gift_seen, created_at
             FROM orders
             WHERE email = ? AND is_gift = 1
             ORDER BY created_at DESC, id DESC`,
            [email]
        );
        return attachItems(orders);
    },

    async markGiftsSeen(email) {
        await db.execute(
            'UPDATE orders SET gift_seen = 1 WHERE email = ? AND is_gift = 1 AND gift_seen = 0',
            [email]
        );
    },

    // Todas las órdenes (panel de administración), con búsqueda y paginación.
    async findAll({ q = '', limit = 15, offset = 0 } = {}) {
        const term = String(q).trim();
        const asId = /^\d+$/.test(term) ? Number(term) : -1;
        const where = term ? 'WHERE email LIKE ? OR id = ?' : '';
        const args = term ? [`%${term}%`, asId] : [];

        const [[{ total }]] = await db.query(`SELECT COUNT(*) AS total FROM orders ${where}`, args);
        const [orders] = await db.query(
            `SELECT id, email, total, is_gift, sender_email, gift_seen, created_at
             FROM orders ${where}
             ORDER BY created_at DESC, id DESC
             LIMIT ? OFFSET ?`,
            [...args, limit, offset]
        );
        return { total, orders: await attachItems(orders) };
    },

    async findById(id) {
        const [orders] = await db.query(
            `SELECT id, email, total, is_gift, sender_email, gift_seen, created_at
             FROM orders
             WHERE id = ?`,
            [id]
        );
        const [order] = await attachItems(orders);
        return order || null;
    },
};

module.exports = Order;