# taskapi

A task management REST API built with Express and SQLite.

> **Note:** This project is intentionally incomplete — features will be added via PRs.

## Setup

```bash
# Install dependencies
npm install

# Configure environment
cp .env.example .env
# Edit .env and set a strong JWT_SECRET

# Seed the database
npm run seed

# Start the server
npm start
# or for development with auto-reload:
npm run dev
```

## Available Endpoints

| Method | Path         | Auth required | Description              |
|--------|--------------|---------------|--------------------------|
| GET    | /health      | No            | Health check             |
| GET    | /tasks       | Yes           | List tasks (paginated)   |
| GET    | /users/:id   | Yes           | Get a user by ID         |

### Authentication

All protected routes require a Bearer token in the `Authorization` header:

```
Authorization: Bearer <jwt>
```

To generate a token for local testing:

```js
const jwt = require('jsonwebtoken');
const token = jwt.sign({ sub: 1 }, process.env.JWT_SECRET, { expiresIn: '1d' });
console.log(token);
```

### GET /tasks

Returns a paginated list of all tasks.

**Query parameters**

| Param | Default | Description                     |
|-------|---------|---------------------------------|
| page  | 1       | Page number (>= 1)              |
| limit | 20      | Results per page (1 – 100)      |

**Response**

```json
{
  "data": [
    {
      "id": 1,
      "title": "Set up CI pipeline",
      "description": "Configure GitHub Actions for lint and test",
      "status": "done",
      "created_at": "2024-01-15 10:00:00",
      "user_id": 1,
      "user_name": "Alice Nguyen"
    }
  ],
  "meta": {
    "total": 10,
    "page": 1,
    "limit": 20,
    "pages": 1
  }
}
```

### GET /users/:id

Returns a single user's public profile.

**Response**

```json
{
  "data": {
    "id": 1,
    "name": "Alice Nguyen",
    "email": "alice@example.com",
    "created_at": "2024-01-15 10:00:00"
  }
}
```

## Database Schema

```
users   — id, name, email, password_hash, created_at
tasks   — id, user_id, title, description, status, created_at
uploads — id, task_id, filename, filepath, created_at
```

## What's coming via PRs

- `POST /auth/login` — issue JWTs
- `POST /tasks` — create a task
- `GET /tasks?search=` — full-text search
- `POST /tasks/:id/uploads` — file attachments
