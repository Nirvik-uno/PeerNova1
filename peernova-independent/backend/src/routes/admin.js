const router = require('express').Router();
const { requireAuth, requireAdmin } = require('../middleware/auth');
const User = require('../models/User');
const Skill = require('../models/Skill');
const SessionRequest = require('../models/SessionRequest');
const Review = require('../models/Review');
router.get('/stats', requireAuth, requireAdmin, async (_req, res, next) => {
  try {
    const [users, skills, requests, completed, reviews] = await Promise.all([
      User.countDocuments(), Skill.countDocuments({ active: true }), SessionRequest.countDocuments(), SessionRequest.countDocuments({ status: 'completed' }), Review.countDocuments(),
    ]);
    res.json({ stats: { users, skills, requests, completed, reviews } });
  } catch (error) { next(error); }
});
module.exports = router;
