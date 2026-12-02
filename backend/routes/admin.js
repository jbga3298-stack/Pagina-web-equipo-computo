const express = require('express');
const Admin = require('../models/admin');
const Order = require('../models/order');
const Item = require('../models/item');
const HttpError = require('../utils/httpError');
const { parseId } = require('../utils/validators');

// Este router se monta en app.js detrás de authenticateToken + requireAdmin,
// así que aquí ya sabemos que quien llama es administrador.
const router = express.Router();

// ---------- Resumen ----------
router.get('/stats', async (req, res) => {
    res.json(await Admin.stats());
});

// ---------- Órdenes ----------
const PAGE_SIZE = 15;

router.get('/orders', async (req, res) => {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const q = typeof req.query.q === 'string' ? req.query.q.slice(0, 100) : '';
    const { total, orders } = await Order.findAll({
        q,
        limit: PAGE_SIZE,
        offset: (page - 1) * PAGE_SIZE,
    });
    res.json({ orders, total, page, pages: Math.max(1, Math.ceil(total / PAGE_SIZE)) });
});

// ---------- Productos ----------
const isMoney = (n) =>
    typeof n === 'number' && n > 0 && n <= 1_000_000 && Math.round(n * 100) / 100 === n;

// Texto opcional: '' -> null; si es muy largo, error.
function optText(value, label, max) {
    if (value === undefined) return undefined;
    if (value === null || value === '') return null;
    if (typeof value !== 'string' || value.trim().length > max) {
        throw new HttpError(400, `${label} debe ser texto de máximo ${max} caracteres`);
    }
    return value.trim();
}

function parseProduct(body = {}) {
    const { title, price, image, old_price } = body;

    if (typeof title !== 'string' || !title.trim() || title.trim().length > 100) {
        throw new HttpError(400, 'El nombre es obligatorio (máximo 100 caracteres)');
    }
    if (!isMoney(price)) {
        throw new HttpError(400, 'El precio debe ser mayor a 0 y tener máximo 2 decimales');
    }
    // La foto es opcional: vacío = el front muestra un ícono. Solo nombre de archivo (carpeta backend/img).
    const img = image === undefined || image === null ? '' : image;
    if (typeof img !== 'string' || (img !== '' && !/^[\w.-]{1,255}$/.test(img))) {
        throw new HttpError(400, 'La foto debe ser un nombre de archivo (ej. teclado.jpg) o quedar vacía');
    }

    let oldPrice;
    if (old_price !== undefined) {
        if (old_price === null || old_price === '') oldPrice = null;
        else if (!isMoney(old_price)) throw new HttpError(400, 'El precio anterior no es válido');
        else oldPrice = old_price;
    }

    return {
        title: title.trim(),
        price,
        image: img,
        old_price: oldPrice,
        brand: optText(body.brand, 'La marca', 50),
        category: optText(body.category, 'La categoría', 50),
        badge: optText(body.badge, 'La etiqueta', 30),
        icon: optText(body.icon, 'El ícono', 30),
    };
}

router.get('/products', async (req, res) => {
    const [products, columns] = await Promise.all([Item.getAll(), Item.columns()]);
    res.json({ products, columns });
});

router.post('/products', async (req, res) => {
    const id = await Item.create(parseProduct(req.body));
    res.status(201).json({ message: 'Producto creado', id });
});

router.put('/products/:id', async (req, res) => {
    const id = parseId(req.params.id);
    if (!(await Item.getById(id))) throw new HttpError(404, 'Producto no encontrado');
    await Item.update(id, parseProduct(req.body));
    res.json({ message: 'Producto actualizado', id });
});

router.delete('/products/:id', async (req, res) => {
    const id = parseId(req.params.id);
    if (!(await Item.getById(id))) throw new HttpError(404, 'Producto no encontrado');
    try {
        await Item.remove(id);
    } catch (err) {
        // order_items.product_id apunta a items.id: no se puede borrar lo que ya se vendió.
        if (err.code === 'ER_ROW_IS_REFERENCED_2') {
            throw new HttpError(409, 'Este producto ya tiene órdenes, por eso no se puede eliminar');
        }
        throw err;
    }
    res.json({ message: 'Producto eliminado', id });
});

// ---------- Usuarios ----------
router.get('/users', async (req, res) => {
    res.json(await Admin.users());
});

// El acceso de administrador está restringido al correo único de la empresa.
router.patch('/users/role', async (req, res) => {
    throw new HttpError(403, 'El acceso de administrador se rige por el correo único de la empresa');
});

module.exports = router;