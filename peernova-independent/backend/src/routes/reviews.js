const router = require('express').Router();
const { requireAuth } = require('../middleware/auth');
const SessionRequest = require('../models/SessionRequest');
const Review = require('../models/Review');
const notify = require('../utils/notify');
router.get('/instructor/:id', async (req, res, next) => {
  try {
    const reviews = await Review.find({ reviewee: req.params.id }).populate('reviewer', 'name avatarUrl').populate('skill', 'title').sort({ createdAt: -1 }).limit(60);
    const aggregate = await Review.aggregate([{ $match: { reviewee: require('mongoose').isValidObjectId(req.params.id) ? new (require('mongoose').Types.ObjectId)(req.params.id) : null } }, { $group: { _id: null, count: { $sum: 1 }, average: { $avg: '$rating' } } }]);
    res.json({ reviews, averageRating: aggregate[0]?.average ? Number(aggregate[0].average.toFixed(1)) : null, reviewCount: aggregate[0]?.count || 0 });
  } catch (error) { next(error); }
});
router.post('/', requireAuth, async (req, res, next) => {
  try {
    const { requestId, rating, comment = '' } = req.body;
    if (!requestId || !Number.isInteger(rating) || rating < 1 || rating > 5 || String(comment).length > 700) return res.status(400).json({ message: 'Provide a rating from 1 to 5 and a short comment.' });
    const request = await SessionRequest.findById(requestId);
    if (!request || request.status !== 'completed') return res.status(400).json({ message: 'Reviews are available after a session is completed.' });
    if (String(request.learner) !== String(req.user.id)) return res.status(403).json({ message: 'Only the learner can review this session.' });
    if (await Review.exists({ request: request.id })) return res.status(409).json({ message: 'This session already has a review.' });
    const review = await Review.create({ request: request.id, skill: request.skill, reviewer: req.user.id, reviewee: request.mentor, rating, comment });
    await notify(request.mentor, req.user.id, request.id, 'review', 'You received a review', `${req.user.name} left feedback after your session.`);
    res.status(201).json({ review });
  } catch (error) { next(error); }
});
module.exports = router;
