# PeerNova independent deployment checklist

## A. Source repository

- [x] Private repository: [`Nirvik-uno/PeerNova1`](https://github.com/Nirvik-uno/PeerNova1).
- [x] Independent application source committed under `peernova-independent/`.
- [x] Private Floot export and environment secrets excluded from Git.
- [ ] Clone the repository if setting up on another computer:

```bash
git clone https://github.com/Nirvik-uno/PeerNova1.git
cd PeerNova1/peernova-independent
```

## B. Connect to the existing Railway project

- [ ] Open the existing Railway project named `PeerNova`.
- [ ] Add a service from GitHub and select the private repository `Nirvik-uno/PeerNova1`.
- [ ] Set the service root directory to `/peernova-independent` (not the repository root).
- [ ] Build command: `npm install && npm run build`.
- [ ] Start command: `npm start`.
- [ ] Healthcheck path: `/api/health`.

## C. Configure MongoDB and application secrets

Create a new MongoDB database and user for this independent deployment. Rotate any password that appeared in prior screenshots. Restrict database network access to the hosting service's supported egress IP/range. Never commit secrets.

Set these Railway app-service variables:

- `MONGO_URI` = the new MongoDB connection string
- `JWT_SECRET` = a long, random secret (at least 32 characters)
- `ACCOUNT_MIGRATION_KEY` = a different long, random secret
- `NODE_ENV` = `production`
- `JWT_EXPIRES_IN` = `7d`

Railway provides the runtime `PORT` variable automatically.

A MongoDB template is currently staged in the Railway project but has not been deployed. Deploying it may incur charges; do not approve the deployment without reviewing its current pricing and confirmation prompt. MongoDB Atlas is an alternative.

## D. Import the existing PeerNova account

- [ ] Keep the separately supplied private export file outside GitHub. Copy it locally to `peernova-independent/migration/floot-export.private.json`.
- [ ] Set `MONGO_URI` and `ACCOUNT_MIGRATION_KEY` in the backend environment.
- [ ] From `peernova-independent/`, run `npm install` and then `npm run import:floot`.
- [ ] The imported admin account has no transferable password hash. Set a fresh password using the login page's “Set its new password” option.
- [ ] Delete the local private export file after verifying the import. It is gitignored.

The source data inspection on 2026-12-07 found one admin account and no skills, requests, reviews, notifications or profile rows. No password hashes or active sessions were available to transfer.

## E. Verify before moving your domain

- [ ] Open `/api/health` and confirm it returns `{ "ok": true, "app": "PeerNova" }`.
- [ ] Claim the migrated admin account and log in.
- [ ] Register a second test student.
- [ ] Publish a skill as the mentor.
- [ ] Request that skill from the second account.
- [ ] Accept and schedule the request as the mentor.
- [ ] Mark it in progress, then completed.
- [ ] Submit a review as the learner.
- [ ] Check notifications and profile/dashboard updates.

## F. Domain

First buy/register a domain through a registrar you choose. In Railway's service Settings/Networking, add it and follow the DNS records Railway provides. Keep the existing Floot site online until all checks above pass and the custom domain resolves to the independent Railway service.
