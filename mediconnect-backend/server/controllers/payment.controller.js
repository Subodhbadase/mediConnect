const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const Razorpay = require('razorpay');
const crypto = require('crypto');
const Appointment = require('../models/Appointment');
const { Payment } = require('../models/index');
const { AppError } = require('../middleware/errorHandler');
const { createNotification } = require('../services/notification.service');
const emailService = require('../services/email.service');

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

// ─── Stripe: Create Payment Intent ───────────────────────────
exports.createStripeIntent = async (req, res, next) => {
  try {
    const { appointmentId } = req.body;
    const appointment = await Appointment.findById(appointmentId)
      .populate({ path: 'doctor', populate: { path: 'user', select: 'firstName lastName' } });

    if (!appointment) return next(new AppError('Appointment not found.', 404));
    if (!appointment.patient.equals(req.user._id)) return next(new AppError('Not authorized.', 403));
    if (appointment.paymentStatus === 'paid') return next(new AppError('Already paid.', 400));

    const intent = await stripe.paymentIntents.create({
      amount: Math.round(appointment.fee * 100), // paise/cents
      currency: 'inr',
      metadata: {
        appointmentId: appointment._id.toString(),
        patientId: req.user._id.toString(),
        doctorName: appointment.doctor.user.fullName,
      },
    });

    const payment = await Payment.create({
      appointment: appointmentId,
      patient: req.user._id,
      doctor: appointment.doctor.user._id,
      amount: appointment.fee,
      currency: 'INR',
      gateway: 'stripe',
      gatewayId: intent.id,
    });

    appointment.payment = payment._id;
    await appointment.save();

    res.status(200).json({
      success: true,
      data: { clientSecret: intent.client_secret, paymentId: payment._id },
    });
  } catch (err) {
    next(err);
  }
};

// ─── Stripe Webhook ───────────────────────────────────────────
exports.stripeWebhook = async (req, res, next) => {
  const sig = req.headers['stripe-signature'];
  let event;

  try {
    event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    return res.status(400).json({ error: `Webhook Error: ${err.message}` });
  }

  try {
    if (event.type === 'payment_intent.succeeded') {
      const intent = event.data.object;
      const payment = await Payment.findOne({ gatewayId: intent.id });
      if (payment) {
        payment.status = 'completed';
        await payment.save();

        const appointment = await Appointment.findById(payment.appointment);
        if (appointment) {
          appointment.paymentStatus = 'paid';
          appointment.status = 'confirmed';
          await appointment.save();
        }

        await createNotification(
          payment.patient,
          'payment_success',
          'Payment Successful',
          `Payment of ₹${payment.amount} received successfully.`,
          { paymentId: payment._id, appointmentId: payment.appointment }
        );
      }
    }

    if (event.type === 'payment_intent.payment_failed') {
      const intent = event.data.object;
      const payment = await Payment.findOne({ gatewayId: intent.id });
      if (payment) {
        payment.status = 'failed';
        await payment.save();
        await createNotification(payment.patient, 'payment_failed', 'Payment Failed', 'Your payment could not be processed. Please try again.');
      }
    }

    res.status(200).json({ received: true });
  } catch (err) {
    next(err);
  }
};

// ─── Razorpay: Create Order ───────────────────────────────────
exports.createRazorpayOrder = async (req, res, next) => {
  try {
    const { appointmentId } = req.body;
    const appointment = await Appointment.findById(appointmentId);
    if (!appointment) return next(new AppError('Appointment not found.', 404));

    const order = await razorpay.orders.create({
      amount: Math.round(appointment.fee * 100),
      currency: 'INR',
      receipt: `receipt_${appointmentId}`,
      notes: { appointmentId: appointmentId.toString() },
    });

    const payment = await Payment.create({
      appointment: appointmentId,
      patient: req.user._id,
      doctor: appointment.doctor,
      amount: appointment.fee,
      currency: 'INR',
      gateway: 'razorpay',
      gatewayId: order.id,
      gatewayOrderId: order.id,
    });

    appointment.payment = payment._id;
    await appointment.save();

    res.status(200).json({
      success: true,
      data: {
        orderId: order.id,
        amount: order.amount,
        currency: order.currency,
        keyId: process.env.RAZORPAY_KEY_ID,
        paymentId: payment._id,
      },
    });
  } catch (err) {
    next(err);
  }
};

// ─── Razorpay: Verify Payment ─────────────────────────────────
exports.verifyRazorpayPayment = async (req, res, next) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

    const expected = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    if (expected !== razorpay_signature) {
      return next(new AppError('Payment verification failed.', 400));
    }

    const payment = await Payment.findOne({ gatewayOrderId: razorpay_order_id });
    if (!payment) return next(new AppError('Payment record not found.', 404));

    payment.status = 'completed';
    payment.gatewaySignature = razorpay_signature;
    await payment.save();

    const appointment = await Appointment.findById(payment.appointment);
    if (appointment) {
      appointment.paymentStatus = 'paid';
      appointment.status = 'confirmed';
      await appointment.save();
    }

    await createNotification(
      payment.patient,
      'payment_success',
      'Payment Successful',
      `Payment of ₹${payment.amount} verified successfully.`
    );

    res.status(200).json({ success: true, message: 'Payment verified successfully.', data: payment });
  } catch (err) {
    next(err);
  }
};

// ─── Get Payment History ──────────────────────────────────────
exports.getMyPayments = async (req, res, next) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const query = { patient: req.user._id };

    const total = await Payment.countDocuments(query);
    const payments = await Payment.find(query)
      .populate({ path: 'appointment', populate: [
        { path: 'patient', select: 'firstName lastName' },
        { path: 'doctor', populate: { path: 'user', select: 'firstName lastName' } },
      ]})
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    res.status(200).json({
      success: true,
      data: payments,
      pagination: { total, page: Number(page), pages: Math.ceil(total / limit) },
    });
  } catch (err) {
    next(err);
  }
};

// ─── Refund ───────────────────────────────────────────────────
exports.refund = async (req, res, next) => {
  try {
    const payment = await Payment.findById(req.params.id);
    if (!payment) return next(new AppError('Payment not found.', 404));
    if (payment.status !== 'completed') return next(new AppError('Only completed payments can be refunded.', 400));

    if (payment.gateway === 'stripe') {
      const refund = await stripe.refunds.create({ payment_intent: payment.gatewayId });
      payment.refundId = refund.id;
    } else if (payment.gateway === 'razorpay') {
      const refund = await razorpay.payments.refund(payment.gatewayId, { amount: payment.amount * 100 });
      payment.refundId = refund.id;
    }

    payment.status = 'refunded';
    payment.refundAmount = payment.amount;
    payment.refundReason = req.body.reason || 'Appointment cancelled';
    payment.refundedAt = new Date();
    await payment.save();

    res.status(200).json({ success: true, message: 'Refund initiated successfully.', data: payment });
  } catch (err) {
    next(err);
  }
};
