require('dotenv').config();
const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const User = require('../models/User');

async function main() {
  const inputPath = process.env.FLOOT_EXPORT_FILE || path.resolve(process.cwd(), '../migration/floot-export.private.json');
  if (!process.env.MONGO_URI) throw new Error('Set MONGO_URI before importing.');

  const rawSnapshot = process.env.FLOOT_EXPORT_JSON ||
    (fs.existsSync(inputPath) ? fs.readFileSync(inputPath, 'utf8') : null);
  if (!rawSnapshot) throw new Error('No Floot export JSON or export file was provided.');

  const snapshot = JSON.parse(rawSnapshot);
  if (snapshot.source !== 'PeerNova Floot PostgreSQL export') throw new Error('Unexpected export source. Refusing to import.');
  await mongoose.connect(process.env.MONGO_URI, {
    dbName: process.env.MONGO_DB_NAME || 'peernova',
  });

  let importedUsers = 0;
  for (const row of snapshot.users || []) {
    if (!row.email || !row.display_name) continue;
    const email = row.email.toLowerCase().trim();
    await User.findOneAndUpdate({ email }, {
      $setOnInsert: {
        name: row.display_name,
        email,
        role: row.role === 'admin' ? 'admin' : 'student',
        passwordHash: null,
        needsPasswordSetup: true,
        branch: row.branch || '',
        year: row.year_of_study || '',
        bio: row.bio || '',
        avatarUrl: row.avatar_url || '',
        createdAt: row.created_at ? new Date(row.created_at) : new Date(),
      }
    }, { upsert: true, new: true, setDefaultsOnInsert: true });
    importedUsers++;
  }

  console.log(`Imported or preserved ${importedUsers} user account(s).`);
  console.log('Imported accounts have no transferable password hash; each must use the migrated-account password setup screen.');
  console.log('Current source snapshot contains no skills, requests, reviews, notifications or profile rows to import.');
  await mongoose.disconnect();
}
main().catch(async error => {
  console.error('Import failed:', error.message);
  try { await mongoose.disconnect(); } catch {}
  process.exit(1);
});
