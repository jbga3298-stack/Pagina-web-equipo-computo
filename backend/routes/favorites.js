const express = require('express');
const db = require('../db');

const router = express.Router();

// Obtener todos los favoritos del usuario autenticado
router.get('/', async (req, res, next) => {
  try {
    const userId = req.user.id;
    const [rows] = await db.query(
      `SELECT i.id, i.title AS name, i.price, i.image
       FROM user_favorites uf
       INNER JOIN items i ON uf.item_id = i.id
       WHERE uf.user_id = ?
       ORDER BY uf.created_at DESC`,
      [userId]
    );
    res.json({ body: rows });
  } catch (err) {
    next(err);
  }
});

// Agregar o quitar un producto de favoritos (toggle)
router.post('/toggle', async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { itemId } = req.body;

    if (!itemId) {
      return res.status(400).json({ message: 'itemId es obligatorio' });
    }

    const [existing] = await db.query(
      'SELECT id FROM user_favorites WHERE user_id = ? AND item_id = ?',
      [userId, itemId]
    );

    if (existing.length > 0) {
      await db.query('DELETE FROM user_favorites WHERE user_id = ? AND item_id = ?', [
        userId,
        itemId,
      ]);
      return res.json({ action: 'removed', itemId });
    }

    await db.query('INSERT INTO user_favorites (user_id, item_id) VALUES (?, ?)', [
      userId,
      itemId,
    ]);
    res.json({ action: 'added', itemId });
  } catch (err) {
    next(err);
  }
});

module.exports = router;