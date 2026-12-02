const HttpError = require('./httpError');

let client;

// Crea el cliente de Stripe solo cuando hace falta (así el servidor
// arranca aunque aún no tengas STRIPE_SK mientras haces pruebas).
function getStripe() {
    if (!client) {
        if (!process.env.STRIPE_SK) {
            throw new HttpError(500, 'Stripe no está configurado (falta STRIPE_SK en .env)');
        }
        client = require('stripe')(process.env.STRIPE_SK);
    }
    return client;
}

// Moneda del cobro. Cámbiala en .env con CURRENCY=pen (u otra que tu cuenta de Stripe soporte).
function getCurrency() {
    return (process.env.CURRENCY || 'usd').toLowerCase();
}

module.exports = { getStripe, getCurrency };
