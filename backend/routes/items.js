const express = require('express');
const Item = require('../models/item');
const HttpError = require('../utils/httpError');
const { parseId } = require('../utils/validators');

const router = express.Router();

// Solo quien tenga la clave (ADMIN_KEY en .env) puede crear productos.
function requireAdmin(req, res, next) {
    const key = process.env.ADMIN_KEY;
    if (!key) {
        return next(new HttpError(403, 'La creación de productos está deshabilitada (falta ADMIN_KEY en .env)'));
    }
    if (req.get('x-admin-key') !== key) {
        return next(new HttpError(401, 'Clave de administrador inválida'));
    }
    next();
}

// Lista de productos
router.get('/', async (req, res) => {
    res.json(await Item.getAll());
});

// Producto por id en el body (se mantiene por compatibilidad)
router.post('/item', async (req, res) => {
    const item = await Item.getById(parseId(req.body?.itemid, 'itemid'));
    if (!item) throw new HttpError(404, 'Item no encontrado');
    res.json(item);
});

// Producto por id en la URL: GET /items/3
router.get('/:id', async (req, res) => {
    const item = await Item.getById(parseId(req.params.id));
    if (!item) throw new HttpError(404, 'Item no encontrado');
    res.json(item);
});

// Crear producto (protegido)
router.post('/', requireAdmin, async (req, res) => {
    const { title, price, image } = req.body || {};

    if (typeof title !== 'string' || !title.trim() || title.trim().length > 100) {
        throw new HttpError(400, 'title es obligatorio (máximo 100 caracteres)');
    }
    if (typeof price !== 'number' || !(price > 0) || price > 1000000 || Math.round(price * 100) / 100 !== price) {
        throw new HttpError(400, 'price debe ser un número mayor a 0 con máximo 2 decimales');
    }
    if (typeof image !== 'string' || !/^[\w.-]{1,255}$/.test(image)) {
        throw new HttpError(400, 'image debe ser un nombre de archivo (ej. sonic.jpg)');
    }

    const id = await Item.create({ title: title.trim(), price, image });
    res.status(201).json({ message: 'Item creado', id });
});

module.exports = router;
