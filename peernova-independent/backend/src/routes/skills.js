const router = require('express').Router();
const Skill = require('../models/Skill');
const Review = require('../models/Review');
const { requireAuth } = require('../middleware/auth');
const notify = require('../utils/notify');

router.get('/', async (req, res, next) => {
  try {
    const filter = { active: true };
    if (req.query.category && req.query.category !== 'All') filter.category = req.query.category;
    if (req.query.owner) filter.owner = req.query.owner;
    if (req.query.mine === 'true') {
      if (!req.user) return res.status(401).json({ message: 'Sign in to view your skills.' });
      filter.owner = req.user.id;
    }
    let query = Skill.find(filter).populate('owner', 'name branch year avatarUrl').sort({ createdAt: -1 }).limit(100);
    if (req.query.search) {
      const term = String(req.query.search).trim().slice(0, 80);
      if (term) filter.$text = { $search: term };
      query = Skill.find(filter).populate('owner', 'name branch year avatarUrl').sort({ createdAt: -1 }).limit(100);
    }
    const skills = await query.lean();
    const ids = skills.map(s => s._id);
    const ratings = ids.length ? await Review.aggregate([{ $match: { skill: { $in: ids } } }, { $group: { _id: '$skill', reviewCount: { $sum: 1 }, averageRating: { $avg: '$rating' } } }]) : [];
    const bySkill = new Map(ratings.map(r => [String(r._id), r]));
    res.json({ skills: skills.map(s => { const r = bySkill.get(String(s._id)); return { ...s, rating: r?.averageRating ? Number(r.averageRating.toFixed(1)) : null, reviewCount: r?.reviewCount || 0 }; }) });
  } catch (error) { next(error); }
});
router.get('/:id', async (req, res, next) => {
  try {
    const skill = await Skill.findById(req.params.id).populate('owner', 'name branch year bio avatarUrl');
    if (!skill || !skill.active) return res.status(404).json({ message: 'Skill not found.' });
    const reviews = await Review.find({ skill: skill.id }).populate('reviewer', 'name avatarUrl').sort({ createdAt: -1 }).limit(30);
    res.json({ skill, reviews });
  } catch (error) { next(error); }
});
router.post('/', requireAuth, async (req, res, next) => {
  try {
    const { title, description, category, level = 'All levels', mode = 'Flexible' } = req.body;
    if (!title || title.trim().length < 3 || !description || description.trim().length < 20 || !category) return res.status(400).json({ message: 'Add a title, category and a description of at least 20 characters.' });
    const skill = await Skill.create({ owner: req.user.id, title, description, category, level, mode });
    res.status(201).json({ skill });
  } catch (error) { next(error); }
});
router.patch('/:id', requireAuth, async (req, res, next) => {
  try {
    const skill = await Skill.findOne({ _id: req.params.id, owner: req.user.id });
    if (!skill) return res.status(404).json({ message: 'Skill not found or you do not have permission to edit it.' });
    for (const key of ['title', 'description', 'category', 'level', 'mode', 'active']) if (req.body[key] !== undefined) skill[key] = req.body[key];
    await skill.save(); res.json({ skill });
  } catch (error) { next(error); }
});
router.delete('/:id', requireAuth, async (req, res, next) => {
  try {
    const skill = await Skill.findOneAndUpdate({ _id: req.params.id, owner: req.user.id }, { active: false }, { new: true });
    if (!skill) return res.status(404).json({ message: 'Skill not found or you do not have permission to remove it.' });
    res.json({ message: 'Skill removed from the catalogue.' });
  } catch (error) { next(error); }
});
module.exports = router;
