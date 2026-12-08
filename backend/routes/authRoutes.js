const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/authController');
const { protect } = require('../middleware/auth');
const { authLimiter } = require('../middleware/rateLimit');
const validate = require('../middleware/validate');
const {
  registerRules,
  loginRules,
  profileRules,
  passwordChangeRules,
  addressRules,
} = require('../middleware/validators');

router.post('/register', authLimiter, registerRules, validate, ctrl.register);
router.post('/login', authLimiter, loginRules, validate, ctrl.login);
router.post('/logout', ctrl.logout);
router.get('/me', protect, ctrl.me);
router.patch('/profile', protect, profileRules, validate, ctrl.updateProfile);
router.patch('/password', protect, passwordChangeRules, validate, ctrl.changePassword);

router.get('/addresses', protect, ctrl.listAddresses);
router.post('/addresses', protect, addressRules, validate, ctrl.addAddress);
router.patch('/addresses/:id', protect, addressRules, validate, ctrl.updateAddress);
router.delete('/addresses/:id', protect, ctrl.deleteAddress);

module.exports = router;
