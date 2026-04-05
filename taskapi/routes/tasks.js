const express = require('express');
const { getDb } = require('../db/database');
const { requireAuth } = require('../middleware/auth');
const { validateQuery } = require('../middleware/validate');

const router = express.Router();

const paginationRules = {
  page:  { type: 'integer', min: 1 },
  limit: { type: 'integer', min: 1, max: 100 },
};

// GET /tasks — list all tasks with pagination
router.get('/', requireAuth, validateQuery(paginationRules), (req, res) => {
  const page  = Math.max(1, parseInt(req.query.page  ?? '1',  10));
  const limit = Math.min(100, Math.max(1, parseInt(req.query.limit ?? '20', 10)));
  const offset = (page - 1) * limit;

  const db = getDb();

  const { total } = db
    .prepare('SELECT COUNT(*) AS total FROM tasks')
    .get();

  const tasks = db
    .prepare(
      `SELECT t.id, t.title, t.description, t.status, t.created_at,
              u.id AS user_id, u.name AS user_name
       FROM tasks t
       JOIN users u ON u.id = t.user_id
       ORDER BY t.created_at DESC
       LIMIT ? OFFSET ?`
    )
    .all(limit, offset);

  res.json({
    data: tasks,
    meta: {
      total,
      page,
      limit,
      pages: Math.ceil(total / limit),
    },
  });
});

module.exports = router;
