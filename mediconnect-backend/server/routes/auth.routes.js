const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/auth.controller');
const { protect } = require('../middleware/auth');
const { validate, registerSchema, loginSchema, forgotPasswordSchema, resetPasswordSchema } = require('../middleware/validate');

router.post('/register',        validate(registerSchema),        ctrl.register);
router.post('/login',           validate(loginSchema),           ctrl.login);
router.post('/refresh',                                          ctrl.refreshToken);
router.post('/logout',          protect,                         ctrl.logout);
router.get ('/me',              protect,                         ctrl.getMe);
router.get ('/verify-email/:token',                              ctrl.verifyEmail);
router.post('/forgot-password', validate(forgotPasswordSchema),  ctrl.forgotPassword);
router.post('/reset-password/:token', validate(resetPasswordSchema), ctrl.resetPassword);
router.post('/change-password', protect,                         ctrl.changePassword);

module.exports = router;