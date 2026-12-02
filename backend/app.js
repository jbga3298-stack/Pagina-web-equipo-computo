require('dotenv').config();

const express = require('express');
const cors = require('cors');
const path = require('path');
const authenticateToken = require('./auth/authenticateToken');
const requireAdmin = require('./auth/requireAdmin');
const log = require('./lib/trace');

const db = require('./db');
const HttpError = require('./utils/httpError');

// Importar rutas
const itemsRoutes = require('./routes/items');
const paymentIntentRoutes = require('./routes/paymentsintent');
const orderRoutes = require('./routes/orders');
// Importar rutas (junto a itemsRoutes, orderRoutes, etc.)
const favoritesRoutes = require('./routes/favorites');

const app = express();

// Middleware
app.use(cors(
    process.env.CORS_ORIGIN
        ? { origin: process.env.CORS_ORIGIN.split(',').map((s) => s.trim()) }
        : undefined
));
app.use(express.json());

// Rutas de autenticación
app.use('/api/signup', require('./routes/signup'));
app.use('/api/login', require('./routes/login'));
app.use('/api/signout', require('./routes/logout'));
app.use('/api/refresh-token', require('./routes/refreshToken'));
app.use('/api/user', authenticateToken, require('./routes/user'));

// Panel de administradores (solo usuarios con role = 'admin')
app.use('/api/admin', authenticateToken, requireAdmin, require('./routes/admin'));

// Rutas de la tienda
app.use('/items', itemsRoutes);
app.use('/create-payment-intent', paymentIntentRoutes);
app.use(['/order', '/orders'], orderRoutes);
app.use('/api/favorites', authenticateToken, favoritesRoutes);
app.use('/img', express.static(path.join(__dirname, 'img')));

app.get('/', (req, res) => {
    res.send('HOME');
});

// 404 para rutas que no existen
app.use((req, res, next) => next(new HttpError(404, 'Ruta no encontrada')));

// Manejo de errores central
app.use((err, req, res, next) => {
    const status = err.status || 500;
    const expose = err instanceof HttpError || err.expose === true;
    if (!expose) console.error('❌ Error no controlado:', err);
    res.status(status).json({ message: expose ? err.message : 'Error interno del servidor' });
});

const PORT = process.env.PORT || 3000;

if (require.main === module) {
    app.listen(PORT, () => {
        console.log(`Servidor corriendo en http://localhost:${PORT}`);
        db.query('SELECT 1')
            .then(() => console.log('✅ Conectado a MySQL'))
            .catch((err) => console.error('❌ No se pudo conectar a MySQL:', err.message));
    });
}

module.exports = app;