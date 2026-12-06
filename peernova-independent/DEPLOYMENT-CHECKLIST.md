# PeerNova independent deployment checklist

## A. Prepare your own source repository

- [ ] Download and extract `PeerNova-independent-source.zip`.
- [ ] Create a NEW private GitHub repository named `peernova` (do not overwrite `campus-skill-exchange`).
- [ ] Upload the extracted `peernova-independent` folder contents to the new repository, or use Git from a terminal:

```bash
git init
git add .
git commit -m "Create independent PeerNova app"
git branch -M main
git remote add origin https://github.com/YOUR_GITHUB_USERNAME/peernova.git
git push -u origin main
```

The private Floot data export is a separate file. Do not add it to GitHub.

## B. Create the Railway deployment

- [ ] In Railway, create a new project using Deploy from GitHub Repo.
- [ ] Choose the new private `peernova` repository.
- [ ] Keep the service root at the repository root.
- [ ] Build command: `npm install && npm run build`.
- [ ] Start command: `npm start`.
- [ ] Healthcheck path: `/api/health`.

## C. Configure MongoDB and secrets

Create a new MongoDB Atlas database/user for this independent deployment, rotate any password that appeared in prior screenshots, and restrict network access to the hosting service's supported egress IP/range. Do not commit secrets.

Set these Railway app-service variables:

- `MONGO_URI` = the new Atlas connection string
- `JWT_SECRET` = a long, random secret (at least 32 characters)
- `ACCOUNT_MIGRATION_KEY` = a different long, random secret
- `NODE_ENV` = `production`
- `JWT_EXPIRES_IN` = `7d`

Railway provides the runtime `PORT` variable automatically.

## D. Import the existing PeerNova account

- [ ] Copy the separately supplied private export file into the extracted project's `migration` folder as `floot-export.private.json`.
- [ ] Set `MONGO_URI` for the import command (use the same new database URI).
- [ ] From the project root run `npm install` then `npm run import:floot`.
- [ ] Keep `ACCOUNT_MIGRATION_KEY` private. The imported admin account must set a fresh password using the login page's “Set its new password” option.
- [ ] Delete the local private export file after verifying the import. It is gitignored.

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

## F. Attach your own domain

First buy/register a domain through a registrar you choose. In Railway's service Settings/Networking, add the domain and follow the exact DNS records Railway provides. Keep the existing Floot site up until all checks above pass and the custom domain resolves to the independent Railway service.
