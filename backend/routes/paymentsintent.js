const express = require('express');
const getOrderAmount = require('../data/getOrderAmount');
const HttpError = require('../utils/httpError');
const { getStripe, getCurrency } = require('../utils/stripe');

const router = express.Router();

router.post('/', async (req, res) => {
    // Acepta el carrito como array directo (front anterior) o como { items: [...] }
    const items = Array.isArray(req.body) ? req.body : req.body?.items;

    // El monto sale SIEMPRE de la base de datos, en centavos
    const amount = await getOrderAmount(items);

    let paymentIntent;
    try {
        paymentIntent = await getStripe().paymentIntents.create({
            amount,
            currency: getCurrency(),
            automatic_payment_methods: { enabled: true },
        });
    } catch (err) {
        if (err instanceof HttpError) throw err;
        console.error('ERROR DETALLADO STRIPE:', {
    message: err.message,
    type: err.type,
    code: err.code,
    statusCode: err.statusCode
});
        throw new HttpError(502, 'No se pudo iniciar el pago');
    }

    res.json({
        clientSecret: paymentIntent.client_secret,
        paymentIntentId: paymentIntent.id,
    });
});

module.exports = router;
