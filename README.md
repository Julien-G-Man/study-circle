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

> **Windows (PowerShell):** if you see "running scripts is disabled on this system", use `npm.cmd` instead of `npm`, e.g. `npm.cmd install`.


- Client: http://localhost:5173
- API: http://localhost:3001/api/health

## Demo
`npm run demo` builds the client, adds sample data and runs the whole app as one process at http://localhost:3001. Use that exact address, because the server accepts changes only from its own origin.

Sign in as `ama@example.com`, `kofi@example.com`, `esi@example.com` or `yaw@example.com`. They share the password in `server/demo.env`. New accounts need an address in the student email domain.

The demo keeps its data in `server/demo.db`, separate from development. Meeting dates are set when the data is added, so delete that file and run the command again shortly before presenting.

## Scripts
| Command | What it does |
|---|---|
| `npm run dev` | Starts server and client together |
| `npm run build` | Builds the client |
| `npm start` | Runs the built app as one process. Needs `NODE_ENV=production`, `APP_ORIGIN` and `DATABASE_PATH` in `server/.env` |
| `npm run demo` | Builds and runs the app with sample data |
| `npm test` | Runs the server and client tests |
