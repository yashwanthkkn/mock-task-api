require('dotenv').config();
const { getDb } = require('./database');

const db = getDb();

const users = [
  { name: 'Alice Nguyen', email: 'alice@example.com', password_hash: '$2b$10$examplehashalice000000000000000000000000000000000000000' },
  { name: 'Bob Okafor',   email: 'bob@example.com',   password_hash: '$2b$10$examplehashbob0000000000000000000000000000000000000000000' },
  { name: 'Carol Smith',  email: 'carol@example.com', password_hash: '$2b$10$examplehashcarol00000000000000000000000000000000000000000' },
];

const insertUser = db.prepare(
  'INSERT OR IGNORE INTO users (name, email, password_hash) VALUES (?, ?, ?)'
);

const insertTask = db.prepare(
  'INSERT OR IGNORE INTO tasks (user_id, title, description, status) VALUES (?, ?, ?, ?)'
);

const seedAll = db.transaction(() => {
  for (const u of users) {
    insertUser.run(u.name, u.email, u.password_hash);
  }

  const userRows = db.prepare('SELECT id FROM users ORDER BY id').all();
  const [u1, u2, u3] = userRows.map((r) => r.id);

  const tasks = [
    [u1, 'Set up CI pipeline',         'Configure GitHub Actions for lint and test', 'done'],
    [u1, 'Write API documentation',    'Document all endpoints in OpenAPI format',   'in_progress'],
    [u1, 'Add rate limiting',          'Protect public routes from abuse',            'pending'],
    [u2, 'Migrate to PostgreSQL',      'Replace SQLite with Postgres for production', 'pending'],
    [u2, 'Implement search endpoint',  'Full-text search across task titles',         'in_progress'],
    [u2, 'Add file upload support',    'Allow attachments on tasks via multipart',    'pending'],
    [u3, 'Fix pagination edge case',   'Last page returns incorrect total count',     'pending'],
    [u3, 'User profile endpoint',      'GET /users/:id with public fields only',      'done'],
    [u3, 'JWT refresh tokens',         'Implement token rotation on refresh',         'pending'],
    [u3, 'Write integration tests',    'Cover auth, tasks, and upload routes',        'in_progress'],
  ];

  for (const t of tasks) {
    insertTask.run(...t);
  }
});

seedAll();

console.log('Seed complete: 3 users, 10 tasks.');
