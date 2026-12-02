const db = require('../db');

const Token = {
  async create(token) {
    await db.query('INSERT INTO tokens (token) VALUES (?)', [token]);
  },

  async findOne({ token }) {
    const [rows] = await db.query('SELECT * FROM tokens WHERE token = ?', [token]);
    return rows.length > 0 ? rows[0] : null;
  },

  async findOneAndDelete({ token }) {
    await db.query('DELETE FROM tokens WHERE token = ?', [token]);
  }
};

module.exports = Token;