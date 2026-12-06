const router = require('express').Router();
const { requireAuth } = require('../middleware/auth');
const Skill = require('../models/Skill');
const SessionRequest = require('../models/SessionRequest');
const notify = require('../utils/notify');
const Review = require('../models/Review');
router.use(requireAuth);
router.get('/me', async (req, res, next) => {
  try {
    const requests = await SessionRequest.find({ $or: [{ learner: req.user.id }, { mentor: req.user.id }] })
      .populate('skill', 'title category').populate('learner', 'name email').populate('mentor', 'name email').sort({ createdAt: -1 }).limit(150);
    const reviewedIds = await Review.find({ reviewer: req.user.id, request: { $in: requests.map(item => item._id) } }).distinct('request');
    const reviewedSet = new Set(reviewedIds.map(String));
    res.json({ requests: requests.map(item => ({ ...item.toObject(), reviewed: reviewedSet.has(String(item._id)) })) });
  } catch (error) { next(error); }
});
router.post('/', async (req, res, next) => {
  try {
    const { skillId, message, preferredDate } = req.body;
    if (!skillId || !message || message.trim().length < 8) return res.status(400).json({ message: 'Choose a skill and write a message of at least 8 characters.' });
    const skill = await Skill.findOne({ _id: skillId, active: true });
    if (!skill) return res.status(404).json({ message: 'This skill is no longer available.' });
    if (String(skill.owner) === String(req.user.id)) return res.status(400).json({ message: 'You cannot request a session from yourself.' });
    const existing = await SessionRequest.findOne({ skill: skill.id, learner: req.user.id, status: { $in: ['pending', 'accepted', 'scheduled', 'in_progress'] } });
    if (existing) return res.status(409).json({ message: 'You already have an active request for this skill.' });
    const request = await SessionRequest.create({ skill: skill.id, learner: req.user.id, mentor: skill.owner, message: message.trim(), preferredDate: preferredDate || null });
    await notify(skill.owner, req.user.id, request.id, 'request', 'A new learning request', `${req.user.name} wants to learn ${skill.title}.`);
    res.status(201).json({ request: await request.populate([{ path: 'skill', select: 'title' }, { path: 'learner', select: 'name' }, { path: 'mentor', select: 'name' }]) });
  } catch (error) { next(error); }
});
router.patch('/:id/status', async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!['accepted', 'rejected', 'cancelled'].includes(status)) return res.status(400).json({ message: 'Invalid request status.' });
    const request = await SessionRequest.findById(req.params.id).populate('skill', 'title');
    if (!request) return res.status(404).json({ message: 'Request not found.' });
    const isMentor = String(request.mentor) === String(req.user.id);
    const isLearner = String(request.learner) === String(req.user.id);
    if (status === 'accepted' || status === 'rejected') {
      if (!isMentor || request.status !== 'pending') return res.status(403).json({ message: 'Only the mentor can respond to a pending request.' });
    } else if (!isLearner || !['pending', 'accepted', 'scheduled'].includes(request.status)) {
      return res.status(403).json({ message: 'Only the learner can cancel an active request.' });
    }
    request.status = status; await request.save();
    const recipient = isMentor ? request.learner : request.mentor;
    const wording = status === 'accepted' ? 'accepted' : status === 'rejected' ? 'declined' : 'cancelled';
    await notify(recipient, req.user.id, request.id, 'request_update', 'Learning request updated', `${req.user.name} ${wording} your request for ${request.skill?.title || 'a skill'}.`);
    res.json({ request });
  } catch (error) { next(error); }
});
router.patch('/:id/schedule', async (req, res, next) => {
  try {
    const { scheduledDate } = req.body;
    const date = new Date(scheduledDate);
    if (!scheduledDate || Number.isNaN(date.getTime()) || date <= new Date()) return res.status(400).json({ message: 'Choose a valid future date and time.' });
    const request = await SessionRequest.findOne({ _id: req.params.id, mentor: req.user.id, status: { $in: ['accepted', 'scheduled'] } });
    if (!request) return res.status(404).json({ message: 'Accepted request not found.' });
    request.scheduledDate = date; request.status = 'scheduled'; await request.save();
    await notify(request.learner, req.user.id, request.id, 'schedule', 'Session scheduled', `Your mentor scheduled a session for ${date.toLocaleString()}.`);
    res.json({ request });
  } catch (error) { next(error); }
});
router.patch('/:id/progress', async (req, res, next) => {
  try {
    const { status, progressNote = '' } = req.body;
    if (!['in_progress', 'completed'].includes(status)) return res.status(400).json({ message: 'Invalid session progress.' });
    const request = await SessionRequest.findOne({ _id: req.params.id, mentor: req.user.id, status: { $in: ['accepted', 'scheduled', 'in_progress'] } });
    if (!request) return res.status(404).json({ message: 'Session not found or not available for progress updates.' });
    request.status = status; request.progressNote = String(progressNote).slice(0, 500); await request.save();
    await notify(request.learner, req.user.id, request.id, 'session_update', status === 'completed' ? 'Session completed' : 'Session in progress', `${req.user.name} updated your learning session.`);
    res.json({ request });
  } catch (error) { next(error); }
});
module.exports = router;
