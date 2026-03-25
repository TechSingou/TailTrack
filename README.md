# TailTrack

A full-stack real-time log monitoring application. The backend streams live log entries to connected clients over WebSocket with server-side per-client filtering. The frontend (Vue.js) displays logs in an interactive dashboard with charts, a searchable table, and a time-based filter — updated in real time.

## Architecture

```
TailTrack/
├── nodejs-backend/     # Node.js + Express + Socket.io API
└── frontend-vuejs/     # Vue 3 + Vite dashboard
```

---

## Backend

### Tech stack

| Layer | Technology |
|-------|-----------|
| Runtime | Node.js |
| Framework | Express |
| Real-time | Socket.io |
| Database | MongoDB via Mongoose |
| Auth | JWT + cookie-session |
| Security | Helmet, CORS, rate limiting |
| Testing | Jest + Supertest |
| Container | Docker |

### How it works

TailTrack tails a log file on the server and fans out new entries to all connected WebSocket clients. Each client sets its own time-based filter (e.g. "today", "this week") — filtering runs on the server so clients only receive what they asked for. Logs are batched and flushed every 5 seconds. A circular buffer of the last 500 entries is kept in memory so new clients receive recent history on connect.

### Backend structure

```
nodejs-backend/
├── server.js                    # Entry point — HTTP + Socket.io server
├── app/
│   ├── config/
│   │   ├── db.config.js         # MongoDB connection string
│   │   └── auth.config.js       # JWT secret
│   ├── controllers/
│   │   ├── auth.controller.js   # register, login, refresh, logout
│   │   └── user.controller.js
│   ├── middlewares/
│   │   ├── authJwt.js           # JWT verification + role guards
│   │   └── verifySignUp.js      # duplicate check on signup
│   ├── models/
│   │   ├── user.model.js
│   │   └── role.model.js
│   ├── routes/
│   │   ├── auth.routes.js
│   │   └── user.routes.js
│   └── streaming/
│       ├── socketServer.js      # Socket.io — log fan-out, per-client buffering
│       ├── logParser.js         # Parses raw log lines into structured objects
│       ├── logFilter.js         # Matches log timestamps against client filters
│       └── idManager.js         # Manages connected client IDs
└── tests/
    ├── unit/
    │   ├── logParser.test.js
    │   └── logFilter.test.js
    └── integration/
        └── auth.test.js
```

### Backend quick start

**Prerequisites:** Node.js 18+, MongoDB

```bash
cd nodejs-backend
npm install
cp .env.example .env
```

Edit `.env`:

```env
PORT=3000
NODE_ENV=development
MONGO_URI=mongodb://localhost:27017/tailtrack
JWT_SECRET=replace_with_strong_secret_min_32_chars
COOKIE_SECRET=replace_with_another_strong_secret
CORS_ORIGIN=http://localhost:5173
```

```bash
node server.js
# Server running on http://localhost:3000
```

### API endpoints

#### Auth (`/api/auth`)

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/signup` | Public | Register a new user |
| POST | `/signin` | Public | Login — returns JWT |
| POST | `/signout` | Public | Clear session |

#### Users (`/api/user`)

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/` | Bearer token | List all users (admin only) |

### WebSocket events

After connecting with Socket.io:

| Emit | Payload | Description |
|------|---------|-------------|
| `setFilter` | `{ desiredTime: "today" \| "thisweek" \| "lastweek" \| "all" }` | Set your time-based log filter |

| Receive | Payload | Description |
|---------|---------|-------------|
| `filteredLogs` | `Log[]` | Batch of matching log entries, flushed every 5s |

### Running backend tests

```bash
cd nodejs-backend
npm test
```

---

## Frontend

### Tech stack

| Layer | Technology |
|-------|-----------|
| Framework | Vue 3 (Composition API) |
| Build tool | Vite |
| State | Pinia stores |
| Real-time | Socket.io client |
| Charts | Chart.js (via PrimeVue) |
| UI | PrimeVue + Tailwind CSS |
| Container | Docker + Nginx |

### What it does

- **Login / Signup** — JWT-based authentication, session persisted in localStorage
- **Dashboard** — time-based filter dropdown, live log chart (by level), stacked bar chart (by service), both updated via WebSocket in real time
- **Activity log** — full searchable, paginated table of log entries with colour-coded rows by level (INFO / WARN / ERROR)
- **Route guards** — unauthenticated users are redirected to `/login`

### Frontend structure

```
frontend-vuejs/
├── src/
│   ├── App.vue
│   ├── main.js
│   ├── router/
│   │   └── index.js              # Routes: /, /login, /signup, /dashboard, /activity
│   ├── stores/
│   │   ├── auth.js               # Pinia auth store — login, logout, user state
│   │   └── logStore.js           # Pinia log store — shared between Dashboard and LogTable
│   ├── services/
│   │   ├── auth-service.js       # Login / signup API calls
│   │   ├── user-service.js       # User board API call (auth check)
│   │   └── auth-header.js        # Injects Bearer token into requests
│   └── components/
│       ├── Login.vue
│       ├── Signup.vue
│       ├── Dashboard.vue         # Socket.io connection, filter dropdown, charts
│       ├── LogChart.vue          # Doughnut chart — log count by level
│       ├── LogStackedBar.vue     # Stacked bar chart — logs by service over time
│       ├── LogTable.vue          # Searchable, paginated activity log table
│       ├── Header.vue
│       ├── Footer.vue
│       └── NotFound.vue
└── nginx.conf                    # Nginx config for Docker deployment
```

### Frontend quick start

**Prerequisites:** Node.js 18+

```bash
cd frontend-vuejs
npm install
cp .env.example .env
```

Edit `.env`:

```env
VITE_API_URL=http://localhost:3000
VITE_SOCKET_URL=http://localhost:3000
```

```bash
npm run dev
# Dashboard running on http://localhost:5173
```

### Routes

| Path | View | Auth required |
|------|------|---------------|
| `/` | Signup | No |
| `/login` | Login | No |
| `/signup` | Signup | No |
| `/dashboard` | Live log charts + filter | Yes |
| `/activity` | Searchable log table | Yes |

---

## Docker (full stack)

Runs backend + frontend + MongoDB together:

```bash
# Set required secrets
cp .env.example .env   # or create manually

docker compose up --build
```

| Service | URL |
|---------|-----|
| Frontend | http://localhost:80 |
| Backend API | http://localhost:3000 |

The log file is persisted in a Docker volume across container restarts.

---

## Author

**Singou Dembele** — [GitHub](https://github.com/TechSingou) · [LinkedIn](https://www.linkedin.com/in/singou-k-dembele/)
