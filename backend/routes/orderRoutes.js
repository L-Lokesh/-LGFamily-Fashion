const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/orderController');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { orderRules } = require('../middleware/validators');

router.use(protect);
router.post('/', orderRules, validate, ctrl.createOrder);
router.get('/my', ctrl.myOrders);
router.get('/:id', ctrl.getOrder);
router.post('/:id/cancel', ctrl.cancelOrder);

module.exports = router;
