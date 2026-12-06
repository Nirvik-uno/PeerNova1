const router = require('express').Router();
const { requireAuth } = require('../middleware/auth');
const Notification = require('../models/Notification');
router.use(requireAuth);
router.get('/', async (req, res, next) => {
  try {
    const [notifications, unreadCount] = await Promise.all([
      Notification.find({ user: req.user.id }).sort({ createdAt: -1 }).limit(100).lean(),
      Notification.countDocuments({ user: req.user.id, read: false }),
    ]);
    res.json({ notifications, unreadCount });
  } catch (error) { next(error); }
});
router.patch('/read-all', async (req, res, next) => {
  try { await Notification.updateMany({ user: req.user.id, read: false }, { read: true }); res.json({ message: 'All notifications marked as read.' }); }
  catch (error) { next(error); }
});
router.patch('/:id/read', async (req, res, next) => {
  try {
    const notification = await Notification.findOneAndUpdate({ _id: req.params.id, user: req.user.id }, { read: true }, { new: true });
    if (!notification) return res.status(404).json({ message: 'Notification not found.' });
    res.json({ notification });
  } catch (error) { next(error); }
});
module.exports = router;
