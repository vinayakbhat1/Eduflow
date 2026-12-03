const router = require('express').Router();
const asyncHandler = require('../utils/asyncHandler');
const validate = require('../middleware/validate');
const { authenticate, requireRole } = require('../middleware/auth');
const c = require('../controllers/offerController');

router.use(authenticate, requireRole('teacher'));

router.get('/', asyncHandler(c.listOffers));
router.post('/', validate(c.createOfferSchema), asyncHandler(c.createOffer));
router.post('/:id/accept', asyncHandler(c.acceptOffer));
router.post('/:id/withdraw', asyncHandler(c.withdrawOffer));

module.exports = router;
