# yt-Backend (TrackFlow API)

NestJS + TypeORM + MySQL. Same migration flow as `tally-node-backend`.

## Setup
1. Create a MySQL database named `trackflow`.
2. Create `.env` in this folder (see the variable names below).
3. `npm install` then `npm run start:dev` (API at `http://localhost:3000/api`, health: `/api/health`).

## Environment variables
`PORT`, `NODE_ENV`, `DB_TYPE`, `DB_HOST`, `DB_PORT`, `DB_USERNAME`, `DB_PASSWORD`, `DB_DATABASE`, `DB_POOL_SIZE`, `JWT_SECRET` (required), `JWT_EXPIRES_IN` (default `7d`), `FRONTEND_URL` (default `http://localhost:4200`, used in reset links)

## First login
Users can only be created by an admin, so create the first one with:
`SEED_ADMIN_EMAIL=you@example.com SEED_ADMIN_PASSWORD=<8+ chars> SEED_ADMIN_NAME="Your Name" npm run seed`
It also adds the starting Environment and Module values. Each part is skipped if its table already has rows.

## API (all under `/api`, Bearer token on everything except login and health)
| Route | Notes |
|---|---|
| `POST /auth/login`, `GET /auth/me` | login returns `{ accessToken, user }` |
| `PATCH /auth/me` | edit your own name |
| `POST /auth/forgot-password` | `{ email }`. Always answers the same, so it cannot be used to find out which emails have accounts. One link per user per minute |
| `POST /auth/reset-password` | `{ token, password }`. Links work once and expire after 1 hour; only the newest link works |
| `POST /auth/change-password` | `{ currentPassword, newPassword }`. Returns a new `accessToken` |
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

## Passwords and email
Changing or resetting a password signs out that user's other sessions (tokens issued before the change are refused).
Emails are not sent yet: `src/mail/mail.service.ts` prints them to the backend console. For "forgot password", start the backend, submit the form, and copy the `/reset-password?token=...` link from the console. To send real mail, replace the body of `MailService.send` (for example with nodemailer and SMTP settings in `.env`).

## Database changes (migrations)
`synchronize` is off. Schema changes only go through migrations:
1. Add or edit an entity in `src/entities/` (one `*.ts` file per entity).
2. `npm run migration:generate` creates `src/migrations/<timestamp>-migration.ts`.
3. Review it, then `npm run migration:run`.
4. `npm run migration:revert` undoes the last migration.
