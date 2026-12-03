const Notification = require('../models/Notification');

// Role comes from the verified token, not from ?role= (old version let anyone read any role's feed).
async function listNotifications(req, res) {
  const items = await Notification.find({ forRole: req.user.role }).sort({ createdAt: -1 }).limit(50);
  res.json(items);
}

module.exports = { listNotifications };
