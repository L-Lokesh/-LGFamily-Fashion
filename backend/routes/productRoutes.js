const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/productController');

router.get('/', ctrl.getProducts);
router.get('/filters', ctrl.getFilterOptions);
router.get('/:slug/reviews', ctrl.getProductReviews);
router.get('/:slug', ctrl.getProductBySlug);

module.exports = router;
