const mysql = require('mysql2/promise');
require('dotenv').config();

const db = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    port: process.env.DB_PORT,
    decimalNumbers: true, // los DECIMAL llegan como número, no como texto
    waitForConnections: true,
    connectionLimit: 10,
});

module.exports = db;
