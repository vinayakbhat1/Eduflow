const router = require('express').Router();
const asyncHandler = require('../utils/asyncHandler');
const { authenticate } = require('../middleware/auth');
const { listNotifications } = require('../controllers/notificationController');

router.get('/', authenticate, asyncHandler(listNotifications));

module.exports = router;
