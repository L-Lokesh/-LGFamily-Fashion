const { body } = require('express-validator');

const emailRule = body('email').isEmail().withMessage('Enter a valid email').normalizeEmail();
const passwordRule = body('password')
  .isLength({ min: 8, max: 72 })
  .withMessage('Password must be 8–72 characters');

const registerRules = [
  body('name').trim().isLength({ min: 2, max: 80 }).withMessage('Enter your full name'),
  emailRule,
  passwordRule,
  body('phone').optional({ values: 'falsy' }).matches(/^[6-9]\d{9}$/).withMessage('Enter a valid 10-digit mobile number'),
];

const loginRules = [emailRule, body('password').notEmpty().withMessage('Password is required')];

const profileRules = [
  body('name').optional().trim().isLength({ min: 2, max: 80 }).withMessage('Enter a valid name'),
  body('email').optional().isEmail().withMessage('Enter a valid email').normalizeEmail(),
  body('phone').optional({ values: 'falsy' }).matches(/^[6-9]\d{9}$/).withMessage('Enter a valid mobile number'),
];

const passwordChangeRules = [
  body('currentPassword').notEmpty().withMessage('Current password is required'),
  body('newPassword').isLength({ min: 8, max: 72 }).withMessage('New password must be at least 8 characters'),
];

const addressRules = [
  body('fullName').trim().isLength({ min: 2, max: 80 }).withMessage('Enter the recipient name'),
  body('phone').matches(/^[6-9]\d{9}$/).withMessage('Enter a valid 10-digit mobile number'),
  body('line1').trim().isLength({ min: 4, max: 160 }).withMessage('Enter the street address'),
  body('line2').optional({ values: 'falsy' }).trim().isLength({ max: 160 }),
  body('city').trim().isLength({ min: 2, max: 80 }).withMessage('Enter the city'),
  body('state').trim().isLength({ min: 2, max: 80 }).withMessage('Enter the state'),
  body('pincode').matches(/^\d{6}$/).withMessage('Enter a valid 6-digit PIN code'),
  body('isDefault').optional().isBoolean(),
];

const orderRules = [
  body('shippingAddress.fullName').trim().isLength({ min: 2, max: 80 }).withMessage('Enter the recipient name'),
  body('shippingAddress.phone').matches(/^[6-9]\d{9}$/).withMessage('Enter a valid 10-digit mobile number'),
  body('shippingAddress.line1').trim().isLength({ min: 4, max: 160 }).withMessage('Enter the street address'),
  body('shippingAddress.line2').optional({ values: 'falsy' }).trim().isLength({ max: 160 }),
  body('shippingAddress.city').trim().isLength({ min: 2, max: 80 }).withMessage('Enter the city'),
  body('shippingAddress.state').trim().isLength({ min: 2, max: 80 }).withMessage('Enter the state'),
  body('shippingAddress.pincode').matches(/^\d{6}$/).withMessage('Enter a valid 6-digit PIN code'),
  body('idempotencyKey').isLength({ min: 8, max: 120 }).withMessage('Missing order request key'),
];

const cartAddRules = [
  body('productId').isMongoId().withMessage('Invalid product'),
  body('variantId').isMongoId().withMessage('Choose a size and colour'),
  body('quantity').optional().isInt({ min: 1, max: 10 }).withMessage('Quantity must be 1–10'),
];

const cartUpdateRules = [body('quantity').isInt({ min: 0, max: 10 }).withMessage('Quantity must be 0–10')];

const reviewRules = [
  body('productId').isMongoId().withMessage('Invalid product'),
  body('rating').isInt({ min: 1, max: 5 }).withMessage('Choose a rating from 1 to 5'),
  body('title').trim().isLength({ min: 3, max: 120 }).withMessage('Add a short review title'),
  body('comment').trim().isLength({ min: 10, max: 1200 }).withMessage('Write at least 10 characters'),
];

const categoryRules = [
  body('name').trim().isLength({ min: 2, max: 80 }).withMessage('Category name is required'),
  body('group').isIn(['age', 'main', 'collection']).withMessage('Choose a category group'),
  body('description').optional({ values: 'falsy' }).trim().isLength({ max: 500 }),
  body('image').optional({ values: 'falsy' }).isString(),
  body('sortOrder').optional().isInt({ min: 0 }),
];

const messageRules = [
  body('name').trim().isLength({ min: 2, max: 80 }).withMessage('Enter your name'),
  emailRule,
  body('phone').optional({ values: 'falsy' }).matches(/^[6-9]\d{9}$/).withMessage('Enter a valid mobile number'),
  body('subject').trim().isLength({ min: 3, max: 120 }).withMessage('Add a subject'),
  body('message').trim().isLength({ min: 10, max: 2000 }).withMessage('Write at least 10 characters'),
];

const newsletterRules = [emailRule];

const productRules = [
  body('name').trim().isLength({ min: 3, max: 160 }).withMessage('Product name is required'),
  body('description').trim().isLength({ min: 20 }).withMessage('Write a longer description'),
  body('brand').trim().notEmpty().withMessage('Brand is required'),
  body('category').isMongoId().withMessage('Choose a category'),
  body('ageGroup')
    .isIn(['newborn', 'kids', 'teens', 'young-adults', 'adults', 'seniors'])
    .withMessage('Choose an age group'),
  body('gender')
    .isIn(['baby', 'boys', 'girls', 'men', 'women', 'unisex'])
    .withMessage('Choose an intended wearer'),
  body('mrp').isFloat({ min: 0 }).withMessage('MRP must be a number'),
  body('price').isFloat({ min: 0 }).withMessage('Price must be a number'),
];

module.exports = {
  registerRules,
  loginRules,
  profileRules,
  passwordChangeRules,
  addressRules,
  orderRules,
  cartAddRules,
  cartUpdateRules,
  reviewRules,
  categoryRules,
  messageRules,
  newsletterRules,
  productRules,
};
