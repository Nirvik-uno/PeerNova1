const router = require('express').Router();
const { requireAuth } = require('../middleware/auth');
const User = require('../models/User');
const Skill = require('../models/Skill');
const SessionRequest = require('../models/SessionRequest');
const Review = require('../models/Review');
router.get('/public/:id', async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select('name email role branch year bio avatarUrl createdAt');
    if (!user) return res.status(404).json({ message: 'Instructor not found.' });
    res.json({ user: { id: user.id, name: user.name, branch: user.branch, year: user.year, bio: user.bio, avatarUrl: user.avatarUrl, createdAt: user.createdAt } });
  } catch (error) { next(error); }
});
router.use(requireAuth);
router.get('/me', async (req, res, next) => {
  try {
    const [skillCount, sessionsCount, rating] = await Promise.all([
      Skill.countDocuments({ owner: req.user.id, active: true }),
      SessionRequest.countDocuments({ $or: [{ learner: req.user.id }, { mentor: req.user.id }], status: { $in: ['accepted', 'scheduled', 'in_progress', 'completed'] } }),
      Review.aggregate([{ $match: { reviewee: req.user._id } }, { $group: { _id: null, averageRating: { $avg: '$rating' }, reviewCount: { $sum: 1 } } }]),
    ]);
    res.json({ profile: { id: req.user.id, name: req.user.name, email: req.user.email, role: req.user.role, branch: req.user.branch, year: req.user.year, bio: req.user.bio, avatarUrl: req.user.avatarUrl, skillCount, sessionsCount, averageRating: rating[0]?.averageRating ? Number(rating[0].averageRating.toFixed(1)) : null, reviewCount: rating[0]?.reviewCount || 0, createdAt: req.user.createdAt } });
  } catch (error) { next(error); }
});
router.patch('/me', async (req, res, next) => {
  try {
    const allowed = ['name', 'branch', 'year', 'bio', 'avatarUrl'];
    for (const key of allowed) if (req.body[key] !== undefined) req.user[key] = String(req.body[key]).trim();
    if (req.user.name.length < 2 || req.user.name.length > 70 || req.user.bio.length > 500) return res.status(400).json({ message: 'Check your profile details and try again.' });
    await req.user.save();
    res.json({ user: { id: req.user.id, name: req.user.name, email: req.user.email, role: req.user.role, branch: req.user.branch, year: req.user.year, bio: req.user.bio, avatarUrl: req.user.avatarUrl } });
  } catch (error) { next(error); }
});
module.exports = router;
