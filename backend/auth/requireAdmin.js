const db = require('../db');
const HttpError = require('../utils/httpError');

const ADMIN_EMAIL = 'admin@nexora.pe';

async function requireAdmin(req, res, next) {
    const email = req.user?.username || req.user?.email;
    if (!email) {
        throw new HttpError(401, 'No autenticado');
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    if (req.user?.role !== 'admin') {
    return next(new HttpError(403, 'Acceso solo para administradores'));
}

    if (normalizedEmail !== ADMIN_EMAIL.toLowerCase()) {
        throw new HttpError(403, 'Acceso restringido al correo único de la empresa');
    }

    const [rows] = await db.query(
        `SELECT id_admin, usuario, nombre, estado
         FROM administradores
         WHERE LOWER(usuario) = ? AND estado = 'Activo'
         LIMIT 1`,
        [normalizedEmail]
    );

    if (rows.length === 0) {
        throw new HttpError(403, 'Cuenta de administrador no activa o no registrada');
    }

    req.admin = rows[0];
    next();
}

module.exports = requireAdmin;
