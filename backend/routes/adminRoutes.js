const express = require('express');
const { body } = require('express-validator');
const router = express.Router();

const { protect, adminOnly } = require('../middleware/auth');
const upload = require('../middleware/upload');
const validate = require('../middleware/validate');
const { categoryRules, productRules } = require('../middleware/validators');

const admin = require('../controllers/adminController');
const products = require('../controllers/adminProductController');
const categories = require('../controllers/categoryController');
const orders = require('../controllers/orderController');
const reviews = require('../controllers/reviewController');
const contact = require('../controllers/contactController');

router.use(protect, adminOnly);

router.get('/dashboard', admin.getDashboard);

router.get('/customers', admin.listCustomers);
router.patch('/customers/:id', admin.toggleCustomer);

router.get('/products', products.adminListProducts);
router.get('/products/:id', products.adminGetProduct);
router.post('/products', productRules, validate, products.createProduct);
router.patch('/products/:id', products.updateProduct);
router.delete('/products/:id', products.deleteProduct);
router.post('/products/:id/restore', products.restoreProduct);
router.patch('/products/:id/variants/:variantId/stock', products.updateVariantStock);
router.post('/upload', upload.single('image'), products.uploadProductImage);

router.get('/categories', categories.listAllCategories);
router.post('/categories', categoryRules, validate, categories.createCategory);
router.patch('/categories/:id', categories.updateCategory);
router.delete('/categories/:id', categories.deleteCategory);

router.get('/orders', orders.adminListOrders);
router.get('/orders/:id', orders.getOrder);
router.patch(
  '/orders/:id/status',
  [body('status').isIn(['Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled'])],
  validate,
  orders.updateOrderStatus
);

router.get('/reviews', reviews.adminListReviews);
router.patch('/reviews/:id/visibility', reviews.toggleReviewVisibility);
router.delete('/reviews/:id', reviews.deleteReview);

router.get('/messages', contact.adminListMessages);
router.patch('/messages/:id', contact.markMessageRead);
router.delete('/messages/:id', contact.deleteMessage);

router.get('/subscribers', contact.adminListSubscribers);
router.delete('/subscribers/:id', contact.deleteSubscriber);

module.exports = router;
