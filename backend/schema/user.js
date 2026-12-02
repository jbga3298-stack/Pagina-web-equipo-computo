const db = require('../db');
const bcrypt = require('bcrypt');
const { generateAccessToken, generateRefreshToken } = require('../auth/sign');
const getUserInfo = require('../lib/getUserInfo');
const Token = require('./token');

const ADMIN_EMAIL = 'admin@nexora.pe';

function buildAuthUser(payload, passwordHash, isAdmin) {
  const normalized = {
    ...payload,
    username: ADMIN_EMAIL,
    role: isAdmin ? 'admin' : (payload.role || 'user')
  };

  return {
    ...normalized,
    isCorrectPassword: async (password, hash) => {
      return await bcrypt.compare(password, hash || passwordHash);
    },
    createAccessToken: () => {
      return generateAccessToken(getUserInfo(normalized));
    },
    createRefreshToken: async () => {
      const refreshToken = generateRefreshToken(getUserInfo(normalized));
      try {
        await Token.create(refreshToken);
        return refreshToken;
      } catch (error) {
        console.error('Error guardando refreshToken:', error);
      }
    }
  };
}

const User = {
  async usernameExists(username) {
    const clean = String(username || '').trim().toLowerCase();

    if (clean === ADMIN_EMAIL) {
      const [admins] = await db.query(
        "SELECT id_admin FROM administradores WHERE LOWER(usuario) = ? AND estado = 'Activo' LIMIT 1",
        [clean]
      );
      if (admins.length > 0) return true;
    }

    const [rows] = await db.query('SELECT id FROM users WHERE LOWER(username) = ? LIMIT 1', [clean]);
    return rows.length > 0;
  },

  async findOne({ username }) {
    const clean = String(username || '').trim().toLowerCase();

    if (clean === ADMIN_EMAIL) {
      const [admins] = await db.query(
        "SELECT id_admin, usuario, password_hash, nombre, estado FROM administradores WHERE LOWER(usuario) = ? AND estado = 'Activo' LIMIT 1",
        [clean]
      );
      if (admins.length === 0) return null;

      const admin = admins[0];
      const [users] = await db.query('SELECT * FROM users WHERE LOWER(username) = ? LIMIT 1', [clean]);
      const baseUser = users[0] || {};

      return buildAuthUser(
        {
          ...baseUser,
          id: baseUser.id ?? admin.id_admin,
          username: admin.usuario,
          name: admin.nombre || baseUser.name || 'Administrador Principal'
        },
        admin.password_hash,
        true
      );
    }

    const [rows] = await db.query('SELECT * FROM users WHERE LOWER(username) = ? LIMIT 1', [clean]);
    if (rows.length === 0) return null;

    const user = rows[0];
    return buildAuthUser(user, user.password, false);
  },

  async create({ username, password, name }) {
    const hashedPassword = await bcrypt.hash(password, 10);
    const [result] = await db.query(
      'INSERT INTO users (username, password, name) VALUES (?, ?, ?)',
      [username, hashedPassword, name]
    );
    return { id: result.insertId, username, name };
  }
};

module.exports = User;