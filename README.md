# StudyOS — Backend API

Express + PostgreSQL + JWT REST API for the StudyOS frontend.

## Quick Start

```bash
npm install
cp .env.example .env     # fill in DATABASE_URL, JWT_SECRET, ANTHROPIC_API_KEY
node src/config/migrate.js  # create tables
node src/config/seed.js     # seed demo user
npm run dev              # http://localhost:4000
```

## API Endpoints

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | /api/auth/register | - | Create account |
| POST | /api/auth/login | - | Login → tokens |
| POST | /api/auth/refresh | - | Refresh access token |
| POST | /api/auth/logout | - | Invalidate refresh token |
| GET | /api/auth/profile | ✓ | Get own profile |
| PATCH | /api/auth/profile | ✓ | Update profile |
| GET | /api/tasks | ✓ | All tasks |
| POST | /api/tasks | ✓ | Create task |
| PATCH | /api/tasks/:id | ✓ | Update task |
| DELETE | /api/tasks/:id | ✓ | Delete task |
| PATCH | /api/tasks/:id/move | ✓ | Move to column |
| GET | /api/notes | ✓ | All notes |
| POST | /api/notes | ✓ | Create note |
| PATCH | /api/notes/:id | ✓ | Update note |
| DELETE | /api/notes/:id | ✓ | Delete note |
| GET | /api/habits | ✓ | All habits + 14-day logs |
| POST | /api/habits | ✓ | Create habit |
| DELETE | /api/habits/:id | ✓ | Delete habit |
| POST | /api/habits/:id/toggle | ✓ | Toggle day done/undone |
| POST | /api/ai/chat | ✓ | AI chat (rate limited) |
| POST | /api/ai/summarize | ✓ | Summarize note |
| GET | /api/ai/history | ✓ | Chat history |
| DELETE | /api/ai/history | ✓ | Clear chat history |
| GET | /health | - | Health check |

## Deploy to Render

1. Push to GitHub
2. Connect repo at render.com → new Web Service
3. Or use `render.yaml` for blueprint deploy
4. Set env vars in Render dashboard: `ANTHROPIC_API_KEY`, `FRONTEND_URL`
5. Run `node src/config/migrate.js` via Render Shell after first deploy
