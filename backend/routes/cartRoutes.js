const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/cartController');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { cartAddRules, cartUpdateRules } = require('../middleware/validators');

router.use(protect);
router.get('/', ctrl.getCart);
router.post('/', cartAddRules, validate, ctrl.addToCart);
router.post('/merge', ctrl.mergeCart);
router.patch('/:variantId', cartUpdateRules, validate, ctrl.updateCartItem);
router.delete('/:variantId', ctrl.removeCartItem);
router.delete('/', ctrl.clearCart);

module.exports = router;
