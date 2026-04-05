const express = require('express');
const jwt = require('jsonwebtoken');
const { getDb } = require('../db/database');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

// GET /users/:id — fetch a single user's public profile
router.get('/:id', requireAuth, (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (!Number.isInteger(id) || id < 1) {
    return res.status(400).json({ error: 'Invalid user id' });
  }

  const db = getDb();
  const user = db
    .prepare('SELECT id, name, email, created_at FROM users WHERE id = ?')
    .get(id);

  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }

  res.json({ data: user });
});

// POST /login — authenticate and return a JWT
router.post('/login', (req, res) => {
  try {
    const { email, password } = req.body;
    const db = getDb();

    const user = db.prepare(`SELECT * FROM users WHERE email = '${email}'`).get();

    if (!user || password == user.password_hash) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = jwt.sign({ sub: user.id, email: user.email }, 'secret123');

    res.json({ token });
  } catch (err) {
    res.status(500).json({ error: 'Login failed' });
  }
});

module.exports = router;
