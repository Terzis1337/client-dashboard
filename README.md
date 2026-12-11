# ClientDesk: Business Client Management Dashboard

[![CI](https://github.com/Terzis1337/client-dashboard/actions/workflows/ci.yml/badge.svg)](https://github.com/Terzis1337/client-dashboard/actions/workflows/ci.yml)

A full-stack web app for managing business clients and their projects. Built as a portfolio project to show a complete, production-style workflow: REST API, authentication, validation, error handling and a responsive React UI.

> **Live demo:** [client-dashboard-bice.vercel.app](https://client-dashboard-bice.vercel.app) · Demo login: `demo@example.com` / `demo1234` (or click **Try the demo account**)
>
> The API runs on Render's free tier, so the first request after a period of inactivity can take 30–50 seconds while the server wakes up.

![Dashboard](docs/screenshots/dashboard.png)

| Clients list | Client detail with projects | Dark mode |
| --- | --- | --- |
| ![Clients list](docs/screenshots/clients.png) | ![Client detail](docs/screenshots/client-detail.png) | ![Dashboard in dark mode](docs/screenshots/dashboard-dark.png) |

## Features

- [x] Register / login with JWT stored in an httpOnly cookie
- [x] Protected routes, with automatic redirect when the session expires
- [x] Clients CRUD (create, read, update, delete)
- [x] Server-side search, status filter and pagination (filters kept in the URL)
- [x] Form validation on both client and server (shared rules with Zod)
- [x] Centralised error handling with consistent JSON errors
- [x] Loading, empty and error states
- [x] Role-based data access (admins see all clients, users see their own)
- [x] Responsive layout (mobile and desktop)
- [x] Dashboard with statistics, charts (Recharts) and recently added clients
- [x] Client detail page with projects CRUD (status, budget, deadline)
- [x] Dark mode (follows the OS setting, with a toggle that's remembered)
- [x] Automated API tests (Vitest + Supertest) and GitHub Actions CI

## Tech stack

| Layer    | Technology |
| -------- | ---------- |
| Frontend | React 19, TypeScript, Vite, Tailwind CSS 4, React Router, TanStack Query, React Hook Form, Zod, Recharts |
| Backend  | Node.js, Express 5, TypeScript, Zod, JSON Web Tokens, bcrypt |
| Database | PostgreSQL with Prisma ORM |
| Tooling  | Docker Compose (local database) |
| Hosting  | Vercel (frontend), Render (API), Neon (PostgreSQL) |

## Architecture

```
client-dashboard/
├── client/                 # React single-page app
│   └── src/
│       ├── api/            # Typed fetch wrappers for every endpoint
│       ├── components/     # Layout and reusable UI (Button, Field, ...)
│       ├── features/       # Feature logic: auth hooks, route guards, form schemas
│       ├── hooks/          # Generic hooks (useDebounce, useTheme)
│       ├── lib/            # React Query client, global 401 handling, formatters
│       └── pages/          # One component per route
├── server/                 # Express REST API
│   ├── prisma/             # Database schema and seed script
│   └── src/
│       ├── config/         # Environment variables, validated at startup
│       ├── routes/         # URL → middleware → controller
│       ├── controllers/    # HTTP layer: read the request, send the response
│       ├── services/       # Business logic and database access
│       ├── schemas/        # Zod validation schemas
│       ├── middleware/     # Auth, validation, error handling
│       └── lib/            # Prisma client, JWT helpers
│   └── tests/              # Vitest + Supertest API tests
├── .github/workflows/      # CI: server typecheck + tests, client build
└── docker-compose.yml
```

The request flow on the backend is **route → middleware (auth, validation) → controller → service → Prisma**. Controllers stay thin; the services contain the logic and can be tested without HTTP.

## Getting started

**Requirements:** Node.js 20+, and Docker (or any local PostgreSQL).

```bash
# 1. Start PostgreSQL
docker compose up -d

# 2. Backend
cd server
cp .env.example .env        # then set JWT_SECRET to a long random string
npm install
npx prisma migrate dev --name init
npm run db:seed             # creates demo data and accounts
npm run dev                 # http://localhost:4000

# 3. Frontend (in a second terminal)
cd client
npm install
npm run dev                 # http://localhost:5173
```

### Running the tests

```bash
cd server
npm test
```

The tests cover routing, authentication, validation and error handling through real HTTP requests (Supertest), plus the validation schemas. They're written so every request is answered before the database is touched, so they need no database and run the same way in CI.

### Seeded accounts

| Email               | Password    | Role  |
| ------------------- | ----------- | ----- |
| `demo@example.com`  | `demo1234`  | USER  |
| `admin@example.com` | `admin1234` | ADMIN |

## API

All endpoints are under `/api`. Errors always look like `{ "message": "...", "errors"?: { "field": ["..."] } }`.

| Method | Endpoint             | Auth | Description |
| ------ | -------------------- | ---- | ----------- |
| POST   | `/auth/register`     | –    | Create an account and log in |
| POST   | `/auth/login`        | –    | Log in (sets the auth cookie) |
| POST   | `/auth/logout`       | –    | Clear the auth cookie |
| GET    | `/auth/me`           | ✓    | Current user |
| GET    | `/clients`           | ✓    | List clients. Query: `search`, `status`, `page`, `limit`, `sortBy`, `order` |
| GET    | `/clients/:id`       | ✓    | One client, with projects |
| POST   | `/clients`           | ✓    | Create a client |
| PUT    | `/clients/:id`       | ✓    | Update a client |
| DELETE | `/clients/:id`       | ✓    | Delete a client and its projects |
| POST   | `/clients/:id/projects` | ✓ | Add a project to a client |
| PUT    | `/projects/:id`      | ✓    | Update a project |
| DELETE | `/projects/:id`      | ✓    | Delete a project |
| GET    | `/stats/dashboard`   | ✓    | Totals, clients per month (last 12), clients by status, recent clients |

## Design decisions

- **JWT in an httpOnly cookie, not localStorage.** JavaScript can't read the token, so an XSS bug can't steal it. In production the cookie is also `Secure`.
- **Validation on both sides.** The frontend validates for instant feedback; the server validates again because the client can never be trusted. Server field errors are mapped back onto the form fields.
- **Server-side pagination and search.** The API never returns the whole table, so the list stays fast as data grows. Indexes on `ownerId` and `status` support the common queries.
- **Ownership checks return 404, not 403.** A user asking for another user's client gets "not found", so the API doesn't reveal which IDs exist.
- **Environment variables are validated at startup.** A missing `DATABASE_URL` or weak `JWT_SECRET` stops the server immediately instead of failing later.
- **Vercel proxies `/api` to the API.** The browser only ever talks to one origin, so the auth cookie is first-party and isn't blocked by browsers that restrict third-party cookies (e.g. Safari). The same `vercel.json` also sends unknown paths to `index.html`, so deep links like `/clients` survive a refresh.
- **React Query for server state.** Caching, loading/error states and refetching after changes come from one place instead of hand-written `useEffect` code. A global handler logs the user out on any `401`.
- **Dark mode through semantic colour tokens.** Components use names like `bg-surface` and `text-fg-muted` (CSS variables exposed to Tailwind) instead of raw palette colours, so dark mode is one set of values in `index.css` rather than `dark:` classes everywhere. A tiny inline script applies the theme before the first paint, so there's no white flash.
- **Code splitting.** The dashboard (and the charting library it needs) is loaded with `React.lazy`, so the login and client pages download less JavaScript.

## Future improvements

- Integration tests against a test database (e.g. a Neon branch or Docker in CI)
- Frontend component tests (React Testing Library)
- Rate limiting on the login endpoint
- Admin page for managing users and roles
- CSV export of clients
