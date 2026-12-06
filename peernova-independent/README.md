# PeerNova — Independent Full-Stack Application

PeerNova is a campus peer-to-peer skill exchange platform. This is a standalone MERN application (MongoDB, Express, React, Node.js) that can be developed locally and deployed without Floot.

## Features

- Email/password registration and login with bcrypt password hashing and JWT authentication.
- Student profiles and a protected administrator role.
- Public searchable skill catalogue with categories, teaching mode, levels and instructor details.
- Create, edit and archive your own skill listings.
- Learning requests with learner/mentor permissions, accept/decline/cancel, scheduling, in-progress and completion workflow.
- Reviews and ratings after completed sessions.
- In-app notifications for requests, scheduling, completion and reviews.
- Personal dashboard, instructor profile page and basic administrator statistics.
- Responsive PeerNova branding and accessible form states.

## Stack

- Frontend: React 18, Vite, React Router, Axios, Lucide icons.
- Backend: Node.js 20+, Express, Mongoose, MongoDB Atlas, JWT, bcryptjs.
- Deployment: single Node service serving the built React app and `/api` endpoints (Railway-compatible).

## Local setup (Windows / macOS / Linux)

1. Install Node.js 20 or newer.
2. Copy `.env.example` to `backend/.env`.
3. Set `MONGO_URI` to your own MongoDB Atlas connection string. Use a new database password; do not reuse a credential that was previously shown in a screenshot.
4. Generate separate long random values for `JWT_SECRET` and `ACCOUNT_MIGRATION_KEY`.
5. From the repository root:

```bash
npm install
npm run dev
```

The Vite frontend runs at `http://localhost:5173` and proxies `/api` to the Express server on port 5000. The API health check is `http://localhost:5000/api/health`.

Build and run the production-style single service locally:

```bash
npm run build
npm start
```

The Express service then serves the frontend from `frontend/dist` and the API from `/api`.

## Environment variables

| Variable | Required | Purpose |
|---|---:|---|
| `MONGO_URI` | yes | MongoDB Atlas connection string |
| `JWT_SECRET` | yes | JWT signing secret (32+ random characters recommended) |
| `ACCOUNT_MIGRATION_KEY` | only for account import | One-time migrated-account claim secret |
| `PORT` | no | Server port; hosting providers set this automatically |
| `NODE_ENV` | no | Set to `production` in hosting |
| `JWT_EXPIRES_IN` | no | Token lifetime; defaults to `7d` |
| `CLIENT_URL` | no | Optional comma-separated CORS origins when hosting frontend separately |
| `VITE_API_URL` | no | Optional API URL only if frontend is hosted separately; leave unset for the single-service deployment |

Never commit `backend/.env`, production secrets, or the private migration export.

## Data migration from the current Floot PeerNova database

A live read-only inspection was performed on 2026-12-07. The source database held one account (an admin) and no skill/request/review/notification/profile rows. There were no password hashes or active sessions available to transfer. The matching private account export is provided separately as `peernova-floot-export.json`.

See [`migration/IMPORT_FROM_FLOOT.md`](migration/IMPORT_FROM_FLOOT.md). Import using:

```bash
npm run import:floot
```

Set `FLOOT_EXPORT_FILE` if the JSON file is stored in a different location. Imported accounts must set a new password using the “Set its new password” option on the login page and the private `ACCOUNT_MIGRATION_KEY` configured in the backend environment.

## Deploy on Railway

The app is structured as one root service, which makes the first deployment simpler: Railway builds the Vite app and the Express server serves it from one public HTTPS origin.

1. Put this folder in a **private GitHub repository**. Keep the separate migration export out of GitHub.
2. In Railway, create a project and choose Deploy from GitHub Repo. Connect the private repo.
3. Use the repository root as the service root. Railway should detect the root `package.json`.
4. Set the build command to `npm install && npm run build` and the start command to `npm start` if Railway does not detect them automatically.
5. Add a MongoDB Atlas database (or use an existing Atlas project with a new database user and rotated password). Allow access from the hosting provider as required by your provider's current networking setup.
6. Add these variables to the Railway app service:
   - `MONGO_URI` — new MongoDB connection string
   - `JWT_SECRET` — long random secret
   - `ACCOUNT_MIGRATION_KEY` — a different long random secret
   - `NODE_ENV` = `production`
   - `JWT_EXPIRES_IN` = `7d`
7. Deploy and check `/api/health`, registration, login, skill publishing, request flow and notifications.
8. Generate a Railway public domain in the service Networking settings. The site is reachable at that URL.
9. To use your own domain, purchase/register it through a domain registrar you choose, add it in Railway's custom-domain settings and apply the DNS records Railway provides. Do not change DNS until the Railway deployment passes its health checks.

Railway's official Express deployment guide covers GitHub deployment, environment variables, service networking and domain generation: https://railway.com/guides/express . Railway variables documentation: https://docs.railway.com/variables .

## Security and operational notes

- The public `/api/skills` catalogue can be browsed without signing in. Mutations and personal data are authenticated.
- User-supplied role values are ignored on registration; only an existing administrator can access `/api/admin/stats`.
- Skill editing/archiving is restricted to the owner.
- Only mentors can accept/reject requests or schedule/complete sessions; only the learner can cancel and review a completed session.
- Use HTTPS in production. Keep secrets in the hosting provider's variable manager.
- Before switching the public domain, test the independent deployment thoroughly. Keep the previous `peernova.floot.app` deployment online until the new deployment has been verified and the data import is confirmed.

## Important migration boundary

This repository is a new, standalone implementation of the features documented by the original public reference repository. The existing Floot production app and its database are not deleted or modified by this migration package. The currently available data export contains only the single account record; there is no other source data to preserve at the export date.
