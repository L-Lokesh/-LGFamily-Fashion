const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/reviewController');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { reviewRules } = require('../middleware/validators');
const { writeLimiter } = require('../middleware/rateLimit');

router.post('/', protect, writeLimiter, reviewRules, validate, ctrl.createReview);
router.patch('/:id', protect, ctrl.updateReview);
router.delete('/:id', protect, ctrl.deleteReview);

module.exports = router;
