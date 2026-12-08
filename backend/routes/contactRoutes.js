const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/contactController');
const validate = require('../middleware/validate');
const { messageRules, newsletterRules } = require('../middleware/validators');
const { writeLimiter } = require('../middleware/rateLimit');

router.post('/messages', writeLimiter, messageRules, validate, ctrl.submitMessage);
router.post('/newsletter', writeLimiter, newsletterRules, validate, ctrl.subscribe);

module.exports = router;
