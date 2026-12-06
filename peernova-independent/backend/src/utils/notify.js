const Notification = require('../models/Notification');
async function notify(user, actor, request, type, title, body) {
  if (!user) return;
  return Notification.create({ user, actor: actor || null, request: request || null, type, title, body });
}
module.exports = notify;
