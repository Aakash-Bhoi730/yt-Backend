# yt-Backend (TrackFlow API)

NestJS + TypeORM + MySQL. Same migration flow as `tally-node-backend`.

## Setup
1. Create a MySQL database named `trackflow`.
2. Create `.env` in this folder (see the variable names below).
3. `npm install` then `npm run start:dev` (API at `http://localhost:3000/api`, health: `/api/health`).

## Environment variables
`PORT`, `NODE_ENV`, `DB_TYPE`, `DB_HOST`, `DB_PORT`, `DB_USERNAME`, `DB_PASSWORD`, `DB_DATABASE`, `DB_POOL_SIZE`, `JWT_SECRET` (required), `JWT_EXPIRES_IN` (default `7d`)

## First login
Users can only be created by an admin, so create the first one with:
`SEED_ADMIN_EMAIL=you@example.com SEED_ADMIN_PASSWORD=<8+ chars> SEED_ADMIN_NAME="Your Name" npm run seed`
It also adds the starting Environment and Module values. Each part is skipped if its table already has rows.

## API (all under `/api`, Bearer token on everything except login and health)
| Route | Notes |
|---|---|
| `POST /auth/login`, `GET /auth/me` | login returns `{ accessToken, user }` |
| `GET /users`, `GET /users/:id` | active users only; `?all=true` includes inactive (admin) |
| `POST /users`, `PATCH /users/:id` | admin only; deactivate with `status: "inactive"` |
| `GET/POST /projects`, `GET/PATCH/DELETE /projects/:id` | list includes `issueCount` and `doneCount`; key is fixed after creation; edit/delete by lead or admin; delete refused while issues exist |
| `GET /issues` | filters `q, project, state, priority, type, assignee (id or unassigned), environment (label or none), module, sort (updated, created, priority)` |
| `GET /issues/:key` | includes `comments` and `activities`, oldest first |
| `POST /issues`, `PATCH /issues/:key` | History lines are written by the server; a patch that changes nothing adds none |
| `DELETE /issues/:key` | soft delete; reporter, project lead or admin |
| `POST /issues/:key/comments` | `{ text }` |
| `GET/POST /field-values` | `?kind=environment` or `module`; issues store the label and the label must exist |

Issue numbers are never reused, even after a delete.

## Database changes (migrations)
`synchronize` is off. Schema changes only go through migrations:
1. Add or edit an entity in `src/entities/` (one `*.ts` file per entity).
2. `npm run migration:generate` creates `src/migrations/<timestamp>-migration.ts`.
3. Review it, then `npm run migration:run`.
4. `npm run migration:revert` undoes the last migration.
