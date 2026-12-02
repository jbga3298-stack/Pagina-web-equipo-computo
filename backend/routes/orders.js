const express = require('express');
const Order = require('../models/order');
const buildOrderLines = require('../data/buildOrderLines');
const HttpError = require('../utils/httpError');
const { getStripe, getCurrency } = require('../utils/stripe');
const { normalizeEmail, toInt } = require('../utils/validators');

const router = express.Router();

const requirePayment = () => process.env.REQUIRE_PAYMENT !== 'false';

async function verifyPayment(paymentIntentId, totalCents) {
    if (typeof paymentIntentId !== 'string' || !paymentIntentId.startsWith('pi_')) {
        throw new HttpError(402, 'Falta el pago: envía el paymentIntentId de Stripe');
    }

    let intent;
    try {
        intent = await getStripe().paymentIntents.retrieve(paymentIntentId);
    } catch (err) {
        if (err instanceof HttpError) throw err;
        console.error('❌ Error consultando Stripe:', err.message);
        throw new HttpError(402, 'No se pudo verificar el pago');
    }

    if (intent.status !== 'succeeded') {
        throw new HttpError(402, 'El pago aún no está completado');
    }
    if (intent.amount !== totalCents || intent.currency !== getCurrency()) {
        throw new HttpError(402, 'El monto pagado no coincide con el pedido');
    }
}

router.post('/', async (req, res) => {
    const email = normalizeEmail(req.body?.email);
    const isGift = Boolean(req.body?.isGift);
    const senderEmail = isGift && req.body?.senderEmail ? normalizeEmail(req.body.senderEmail) : null;
    const { lines, totalCents } = await buildOrderLines(req.body?.items);

    let paymentIntentId = null;
    if (requirePayment()) {
        await verifyPayment(req.body?.paymentIntentId, totalCents);
        paymentIntentId = req.body.paymentIntentId;
    }

    try {
        const orderId = await Order.create({
            email,
            lines,
            totalCents,
            paymentIntentId,
            isGift,
            senderEmail,
        });
        res.status(201).json({
            message: isGift ? 'Regalo enviado exitosamente' : 'Pedido guardado exitosamente',
            orderId,
            total: totalCents / 100,
        });
    } catch (err) {
        if (err.code === 'ER_DUP_ENTRY') {
            throw new HttpError(409, 'Este pago ya fue usado en otra orden');
        }
        throw err;
    }
});

router.get('/gifts', async (req, res) => {
    const email = normalizeEmail(req.query.email);
    if (!email) {
        return res.json([]);
    }
    if (typeof Order.findGiftsByEmail === 'function') {
        return res.json(await Order.findGiftsByEmail(email));
    }
    const allOrders = await Order.findByEmail(email);
    res.json(allOrders.filter((o) => Boolean(o.is_gift)));
});

router.patch('/gifts/seen', async (req, res) => {
    const email = normalizeEmail(req.body?.email || req.query?.email);
    if (!email) {
        return res.json({ ok: true });
    }
    if (typeof Order.markGiftsSeen === 'function') {
        await Order.markGiftsSeen(email);
    }
    res.json({ ok: true });
});

router.get('/', async (req, res) => {
    const email = normalizeEmail(req.query.email);
    res.json(await Order.findByEmail(email));
});

router.get('/:id', async (req, res) => {
    const id = toInt(req.params.id);
    if (!(id > 0)) throw new HttpError(400, 'id inválido');
    const email = normalizeEmail(req.query.email);

    const order = await Order.findById(id);
    if (!order || order.email.toLowerCase() !== email) {
        throw new HttpError(404, 'Orden no encontrada');
    }
    res.json(order);
});

module.exports = router;