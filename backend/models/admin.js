const db = require('../db');
const Order = require('./order');

const DAYS = 14;

// Lista de los últimos N días (texto AAAA-MM-DD) terminando en `hoy`.
function lastDays(hoy, n) {
    const [y, m, d] = hoy.split('-').map(Number);
    const out = [];
    for (let i = n - 1; i >= 0; i--) {
        out.push(new Date(Date.UTC(y, m - 1, d - i)).toISOString().slice(0, 10));
    }
    return out;
}

const Admin = {
    // Todo lo que muestra la pestaña "Resumen".
    async stats() {
        const [[tot]] = await db.query(
            'SELECT COALESCE(SUM(total), 0) AS ventas, COUNT(*) AS ordenes FROM orders'
        );
        const [[usr]] = await db.query('SELECT COUNT(*) AS usuarios FROM users');
        const [[prd]] = await db.query('SELECT COUNT(*) AS productos FROM items');
        const [[per]] = await db.query(
            `SELECT
               COALESCE(SUM(CASE WHEN created_at >= NOW() - INTERVAL 30 DAY THEN total END), 0) AS ult30,
               COALESCE(SUM(CASE WHEN created_at <  NOW() - INTERVAL 30 DAY
                                  AND created_at >= NOW() - INTERVAL 60 DAY THEN total END), 0) AS prev30
             FROM orders`
        );

        const [[{ hoy }]] = await db.query("SELECT DATE_FORMAT(CURDATE(), '%Y-%m-%d') AS hoy");
        const [rows] = await db.query(
            `SELECT DATE_FORMAT(created_at, '%Y-%m-%d') AS fecha,
                    SUM(total) AS total, COUNT(*) AS ordenes
             FROM orders
             WHERE created_at >= CURDATE() - INTERVAL ? DAY
             GROUP BY DATE_FORMAT(created_at, '%Y-%m-%d')`,
            [DAYS - 1]
        );
        const byDay = new Map(rows.map((r) => [r.fecha, r]));
        const ventasPorDia = lastDays(hoy, DAYS).map((fecha) => ({
            fecha,
            total: Number(byDay.get(fecha)?.total || 0),
            ordenes: Number(byDay.get(fecha)?.ordenes || 0),
        }));

        const [top] = await db.query(
            `SELECT i.id, i.title,
                    SUM(oi.qty) AS unidades,
                    SUM(oi.qty * i.price) AS ingresos
             FROM order_items oi
             JOIN items i ON i.id = oi.product_id
             GROUP BY i.id, i.title
             ORDER BY unidades DESC, ingresos DESC
             LIMIT 5`
        );

        const { orders: recientes } = await Order.findAll({ limit: 8, offset: 0 });

        const ventas = Number(tot.ventas);
        const ordenes = Number(tot.ordenes);
        return {
            totales: {
                ventas,
                ordenes,
                ticketPromedio: ordenes ? ventas / ordenes : 0,
                usuarios: Number(usr.usuarios),
                productos: Number(prd.productos),
                ventas30: Number(per.ult30),
                ventasPrev30: Number(per.prev30),
            },
            ventasPorDia,
            topProductos: top.map((t) => ({
                id: t.id,
                title: t.title,
                unidades: Number(t.unidades),
                ingresos: Number(t.ingresos),
            })),
            ordenesRecientes: recientes,
        };
    },

    async users() {
        const [rows] = await db.query(
            `SELECT u.id, u.username, u.name, u.role, u.created_at,
                    (SELECT COUNT(*) FROM orders o WHERE o.email = u.username) AS ordenes
             FROM users u
             ORDER BY u.created_at DESC, u.id DESC`
        );
        return rows.map((r) => ({ ...r, ordenes: Number(r.ordenes) }));
    },

    async setRole(username, role) {
        const [result] = await db.execute('UPDATE users SET role = ? WHERE username = ?', [role, username]);
        return result.affectedRows > 0;
    },
};

module.exports = Admin;