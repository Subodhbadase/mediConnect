const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/payment.controller');
const { protect } = require('../middleware/auth');

router.post('/webhook/stripe',          ctrl.stripeWebhook);
router.post('/stripe/intent',  protect, ctrl.createStripeIntent);
router.post('/razorpay/order', protect, ctrl.createRazorpayOrder);
router.post('/razorpay/verify',protect, ctrl.verifyRazorpayPayment);
router.get('/my',              protect, ctrl.getMyPayments);
router.post('/:id/refund',     protect, ctrl.refund);

module.exports = router;