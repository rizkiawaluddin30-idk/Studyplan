# Studyplan — Student Academic Task Management & Prioritization System

Capstone project. React + Tailwind CSS (frontend), Express + MySQL (backend).

```
Capstone/
├── client/   React 19 + Vite + Tailwind CSS v4 (dashboard UI from Figma)
└── server/   Express REST API + MySQL (mysql2)
    └── sql/  schema.sql, seed.sql
```

## Requirements
- Node.js 20+
- XAMPP (MySQL running on port 3306, user `root`, no password — change in `server/.env`)

## Getting started
```powershell
# 1. Start MySQL from the XAMPP Control Panel

# 2. Backend
cd server
npm install
npm run db:init     # creates the "studyplan" database + demo data (re-run to reset)
npm run dev         # http://localhost:5000

# 3. Frontend (new terminal)
cd client
npm install
npm run dev         # http://localhost:5173
```

> If PowerShell blocks `npm` ("running scripts is disabled"), use `npm.cmd` instead.

## Priority score (0–100)
| Factor | Max | Formula |
|---|---|---|
| Deadline urgency | 40 | `40 × (1 − daysLeft / 14)` |
| Workload | 20 | `20 × min(hours / 6, 1)` |
| Difficulty | 20 | low 7 · medium 13 · high 20 |
| Academic importance | 20 | `20 × min(weight% / 25, 1)` |

Level: **High** ≥ 75 · **Medium** ≥ 50 · **Low** < 50. Logic lives in `server/src/priority.js`.

## API
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/dashboard?subject=&range=7\|14\|all&week=0\|-1` | All dashboard data |
| GET | `/api/subjects` | Subjects |
| GET | `/api/tasks?q=` | Tasks (with priority) |
| POST | `/api/tasks` | Create task |
| PUT | `/api/tasks/:id` | Update task |
| PATCH | `/api/tasks/:id/status` | `{ status: "active" \| "completed" }` |
| DELETE | `/api/tasks/:id` | Delete task |
