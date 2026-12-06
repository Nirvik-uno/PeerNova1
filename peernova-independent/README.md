# PeerNova SkillBridge — Independent Full-Stack Application

PeerNova SkillBridge is a campus peer-to-peer skill exchange platform. This is a standalone MERN application (MongoDB, Express, React, Node.js) that can be developed locally and deployed without Floot.

## Features

- Email/password registration and login with bcrypt password hashing and JWT authentication.
- Student profiles and a protected administrator role.
- Public searchable skill catalogue with categories, teaching mode, levels and instructor details.
- Create, edit and archive your own skill listings.
- Learning requests with learner/mentor permissions, accept/decline/cancel, scheduling, in-progress and completion workflow.
- Reviews and ratings after completed sessions.
- In-app notifications for requests, scheduling, completion and reviews.
- Personal dashboard, instructor profile page and basic administrator statistics.
- Responsive PeerNova SkillBridge branding, accessible form states and social-sharing metadata.

## Stack

- Frontend: React 18, Vite, React Router, Axios, Lucide icons.
- Backend: Node.js 20+, Express, Mongoose, MongoDB Atlas, JWT, bcryptjs.
- Deployment: one Node service serving the built React app and `/api` endpoints.

## Live project

The production application is available at **https://peernova.up.railway.app**. It is deployed independently of Floot and uses its own application service and MongoDB database.

## Repository layout and local setup

The source is in the `peernova-independent/` directory of the GitHub repository `Nirvik-uno/PeerNova1` (currently private). For local development, clone the repo and enter that folder:

```bash
git clone https://github.com/Nirvik-uno/PeerNova1.git
cd PeerNova1/peernova-independent
```

1. Install Node.js 20 or newer.
2. Copy `.env.example` to `backend/.env`.
3. Set `MONGO_URI` to your own MongoDB connection string. Use a new database password; do not reuse a credential that was previously shown in a screenshot.
4. Generate separate long random values for `JWT_SECRET` and `ACCOUNT_MIGRATION_KEY`.
5. From `peernova-independent/` run:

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

## Environment variables

| Variable | Required | Purpose |
|---|---:|---|
| `MONGO_URI` | yes | MongoDB connection string |\n| `MONGO_DB_NAME` | no | Database name; defaults to `peernova` |
| `JWT_SECRET` | yes | JWT signing secret (32+ random characters recommended) |
| `ACCOUNT_MIGRATION_KEY` | only for account import | One-time migrated-account claim secret |
| `PORT` | no | Server port; hosting providers set this automatically |
| `NODE_ENV` | no | Set to `production` in hosting |
| `JWT_EXPIRES_IN` | no | Token lifetime; defaults to `7d` |
| `CLIENT_URL` | no | Optional comma-separated CORS origins when hosting frontend separately |
| `VITE_API_URL` | no | Optional API URL only if frontend is hosted separately; leave unset for single-service deployment |

Never commit `backend/.env`, production secrets, or the private migration export.

## Data migration from Floot

A read-only inspection was performed on 2026-12-07. The source database held one account (an admin) and no skill, request, review, notification or profile rows. There were no password hashes or active sessions available to transfer. The matching private account export is provided separately; it is not stored in this repository.

See [`migration/IMPORT_FROM_FLOOT.md`](migration/IMPORT_FROM_FLOOT.md). Run the importer from the project root:

```bash
npm run import:floot
```

Set `FLOOT_EXPORT_FILE` if the JSON file is stored in a different location. Imported accounts must set a new password using the “Set its new password” option on the login page and the private `ACCOUNT_MIGRATION_KEY` configured in the backend environment.

## Deploy on Railway

The independent source is in `Nirvik-uno/PeerNova1` under `peernova-independent/`. A Railway project named `PeerNova` has already been created.

1. In Railway, open the existing `PeerNova` project and create a service from the private GitHub repository `Nirvik-uno/PeerNova1`.
2. Set the service root directory to `/peernova-independent`.
3. Build command: `npm install && npm run build`.
4. Start command: `npm start`. Healthcheck path: `/api/health`.
5. Configure `MONGO_URI`, `JWT_SECRET`, `ACCOUNT_MIGRATION_KEY`, `NODE_ENV=production` and `JWT_EXPIRES_IN=7d` in the Railway service variables. Railway supplies `PORT`.
6. Use a newly created MongoDB database and user. Rotate any database password that appeared in prior screenshots; do not put secrets in GitHub.
7. Deploy and test `/api/health`, registration, login, skill publishing, the request workflow and notifications before moving any custom domain.

The production project currently runs a Railway application service and a Railway-hosted MongoDB service. Review current Railway usage and billing regularly; hosted infrastructure may incur charges.

The live deployment currently uses `peernova.up.railway.app`. A custom domain can be attached only after the domain has been registered and its ownership verified; then add the exact DNS records supplied by Railway.

## Security and operational notes

- The public `/api/skills` catalogue can be browsed without signing in. Mutations and personal data are authenticated.
- User-supplied role values are ignored on registration; only an existing administrator can access `/api/admin/stats`.
- Skill editing/archiving is restricted to the owner.
- Only mentors can accept/reject requests or schedule/complete sessions; only the learner can cancel and review a completed session.
- Use HTTPS in production. Keep secrets in the hosting provider's variable manager.
- The source repository does not contain the private export or environment values. The available Floot export contains only the single account record; there is no other source application data to preserve as of the inspection date.
