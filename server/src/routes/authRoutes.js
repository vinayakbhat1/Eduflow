const router = require('express').Router();
const rateLimit = require('express-rate-limit');
const asyncHandler = require('../utils/asyncHandler');
const validate = require('../middleware/validate');
const { authenticate } = require('../middleware/auth');
const c = require('../controllers/authController');

// Slows down password guessing. Skipped in tests so suites stay fast.
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  skip: () => process.env.NODE_ENV === 'test',
  message: { message: 'Too many attempts, try again later' },
});

router.post('/signup', authLimiter, validate(c.signupSchema), asyncHandler(c.signup));
router.post('/login', authLimiter, validate(c.loginSchema), asyncHandler(c.login));
router.get('/me', authenticate, c.me);

module.exports = router;
