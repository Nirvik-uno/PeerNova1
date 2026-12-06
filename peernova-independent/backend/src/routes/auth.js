const router = require('express').Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const rateLimit = require('express-rate-limit');
const User = require('../models/User');
const { requireAuth } = require('../middleware/auth');
const authLimit = rateLimit({ windowMs: 15 * 60 * 1000, limit: 25, standardHeaders: 'draft-7', legacyHeaders: false, message: { message: 'Too many attempts. Please try again later.' } });
function tokenFor(user) { return jwt.sign({ sub: user.id, role: user.role }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }); }
function publicUser(user) { return { id: user.id, name: user.name, email: user.email, role: user.role, branch: user.branch, year: user.year, bio: user.bio, avatarUrl: user.avatarUrl, needsPasswordSetup: user.needsPasswordSetup }; }
router.post('/register', authLimit, async (req, res, next) => {
  try {
    const { name, email, password, branch = '', year = '' } = req.body;
    if (!name || name.trim().length < 2 || !email || !/^\S+@\S+\.\S+$/.test(email) || !password || password.length < 8) return res.status(400).json({ message: 'Enter a valid name and email, and a password with at least 8 characters.' });
    const normalized = email.toLowerCase().trim();
    if (await User.exists({ email: normalized })) return res.status(409).json({ message: 'An account with this email already exists.' });
    const user = await User.create({ name: name.trim(), email: normalized, passwordHash: await bcrypt.hash(password, 12), branch, year });
    res.status(201).json({ token: tokenFor(user), user: publicUser(user) });
  } catch (error) { next(error); }
});
router.post('/login', authLimit, async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ message: 'Enter your email and password.' });
    const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+passwordHash');
    if (!user || !user.passwordHash || !(await bcrypt.compare(password, user.passwordHash))) return res.status(401).json({ message: 'Email or password is incorrect. If this is a migrated account, set a new password first.' });
    res.json({ token: tokenFor(user), user: publicUser(user) });
  } catch (error) { next(error); }
});
router.post('/claim-migrated-account', authLimit, async (req, res, next) => {
  try {
    const { email, migrationKey, password } = req.body;
    if (!process.env.ACCOUNT_MIGRATION_KEY || migrationKey !== process.env.ACCOUNT_MIGRATION_KEY) return res.status(403).json({ message: 'Account setup is not authorized.' });
    if (!email || !password || password.length < 8) return res.status(400).json({ message: 'Enter your account email and a password with at least 8 characters.' });
    const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+passwordHash');
    if (!user || !user.needsPasswordSetup) return res.status(404).json({ message: 'No migrated account needs setup for this email.' });
    user.passwordHash = await bcrypt.hash(password, 12);
    user.needsPasswordSetup = false;
    await user.save();
    res.json({ token: tokenFor(user), user: publicUser(user) });
  } catch (error) { next(error); }
});
router.get('/me', requireAuth, (req, res) => res.json({ user: publicUser(req.user) }));
module.exports = router;
