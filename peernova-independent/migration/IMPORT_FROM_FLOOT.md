# Importing the PeerNova Floot data snapshot

A private export snapshot is supplied separately as `peernova-floot-export.json`. Keep it outside any public Git repository.

The database was inspected on 2026-12-07. It contained:

- 1 user account (role: admin)
- 0 active or archived skill records
- 0 learning requests
- 0 reviews
- 0 notifications
- 0 user profile records
- 0 password-hash rows and 0 active sessions

No password hash or session can be migrated. The imported account is created with `needsPasswordSetup: true`. After migration, the owner must use the “Set its new password” option on `/login`, providing the one-time `ACCOUNT_MIGRATION_KEY` configured in the hosting environment.

## Import

1. Copy the private export file to `migration/floot-export.private.json`.
2. Set `MONGO_URI` in `backend/.env` or the shell environment.
3. From the repository root run `npm install`.
4. Run `npm run import:floot`.
5. Remove the export file from the working folder after confirming the import. It is gitignored already.

The importer uses email as the account identity and never copies passwords or active session tokens.
