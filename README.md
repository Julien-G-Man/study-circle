# StudyCircle

Study Group Organizer - CSM399 Capstone Project, Group 10.

React (Vite) client in `client/`, Node.js + Express server in `server/`, one repo using npm workspaces.

## Getting started
Requires Node.js 20 or newer.

```bash
npm install
cp server/.env.example server/.env   # Windows (cmd): copy server\.env.example server\.env
npm run dev
```

- Client: http://localhost:5173
- API: http://localhost:3001/api/health

## Scripts
| Command | What it does |
|---|---|
| `npm run dev` | Starts server and client together |
| `npm run build` | Builds the client |
| `npm start` | Runs the built app as one process. Needs `NODE_ENV=production`, `APP_ORIGIN` and `DATABASE_PATH` in `server/.env` |
| `npm test` | Runs the server and client tests |
