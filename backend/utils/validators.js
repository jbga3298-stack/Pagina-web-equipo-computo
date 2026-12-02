const HttpError = require('./httpError');

// Dominio con puntos bien formados: rechaza "gmail..com", "a@b", espacios, etc.
const EMAIL_RE = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/;

function normalizeEmail(value) {
    const email = typeof value === 'string' ? value.trim().toLowerCase() : '';
    if (!email || email.length > 255 || !EMAIL_RE.test(email)) {
        throw new HttpError(400, 'Correo electrónico inválido');
    }
    return email;
}

// Convierte número o texto numérico a entero; devuelve NaN si no es válido.
function toInt(value) {
    if (typeof value !== 'number' && typeof value !== 'string') return NaN;
    if (typeof value === 'string' && value.trim() === '') return NaN;
    const n = Number(value);
    return Number.isInteger(n) ? n : NaN;
}

function parseId(value, label = 'id') {
    const id = toInt(value);
    if (!(id > 0)) throw new HttpError(400, `${label} inválido`);
    return id;
}

module.exports = { normalizeEmail, toInt, parseId };
