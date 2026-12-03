const router = require('express').Router();
const asyncHandler = require('../utils/asyncHandler');
const { authenticate } = require('../middleware/auth');
const { getTimetable } = require('../controllers/timetableController');

router.get('/', authenticate, asyncHandler(getTimetable));

module.exports = router;
