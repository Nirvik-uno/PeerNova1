const router = require('express').Router();
const { requireAuth } = require('../middleware/auth');
const Skill = require('../models/Skill');
const SessionRequest = require('../models/SessionRequest');
const Review = require('../models/Review');
router.get('/trending', async (_req, res, next) => {
  try {
    const trending = await SessionRequest.aggregate([{ $group: { _id: '$skill', count: { $sum: 1 } } }, { $sort: { count: -1 } }, { $limit: 6 }, { $lookup: { from: 'skills', localField: '_id', foreignField: '_id', as: 'skill' } }, { $unwind: '$skill' }, { $match: { 'skill.active': true } }, { $project: { _id: '$skill._id', title: '$skill.title', category: '$skill.category', count: 1 } }]);
    res.json({ trending });
  } catch (error) { next(error); }
});
router.get('/dashboard', requireAuth, async (req, res, next) => {
  try {
    const user = req.user.id;
    const [mySkills, sent, received, completed, reviews] = await Promise.all([
      Skill.countDocuments({ owner: user, active: true }),
      SessionRequest.countDocuments({ learner: user }),
      SessionRequest.countDocuments({ mentor: user }),
      SessionRequest.countDocuments({ $or: [{ learner: user }, { mentor: user }], status: 'completed' }),
      Review.aggregate([{ $match: { reviewee: req.user._id } }, { $group: { _id: null, average: { $avg: '$rating' }, count: { $sum: 1 } } }]),
    ]);
    res.json({ stats: { mySkills, sent, received, completed, averageRating: reviews[0]?.average ? Number(reviews[0].average.toFixed(1)) : null, reviewCount: reviews[0]?.count || 0 } });
  } catch (error) { next(error); }
});
module.exports = router;
