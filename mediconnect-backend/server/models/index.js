const mongoose = require('mongoose');
const { v4: uuidv4 } = require('uuid');

// ─── Payment ────────────────────────────────────────────────
const paymentSchema = new mongoose.Schema({
  paymentId: { type: String, default: () => `PAY-${uuidv4().slice(0,8).toUpperCase()}`, unique: true },
  appointment: { type: mongoose.Schema.Types.ObjectId, ref: 'Appointment', required: true },
  patient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  doctor:  { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },

  amount:   { type: Number, required: true },
  currency: { type: String, default: 'INR' },

  gateway:   { type: String, enum: ['stripe', 'razorpay', 'cash'], required: true },
  gatewayId: { type: String },  // Stripe paymentIntentId or Razorpay orderId
  gatewayOrderId: { type: String },
  gatewaySignature: { type: String },

  status: { type: String, enum: ['pending', 'processing', 'completed', 'failed', 'refunded'], default: 'pending' },
  refundId: { type: String },
  refundAmount: { type: Number },
  refundReason: { type: String },
  refundedAt: { type: Date },

  metadata: { type: mongoose.Schema.Types.Mixed },
}, { timestamps: true });

paymentSchema.index({ patient: 1, createdAt: -1 });
paymentSchema.index({ appointment: 1 });
paymentSchema.index({ status: 1 });

// ─── Review ─────────────────────────────────────────────────
const reviewSchema = new mongoose.Schema({
  patient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  doctor:  { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor', required: true },
  appointment: { type: mongoose.Schema.Types.ObjectId, ref: 'Appointment', required: true },

  rating: { type: Number, required: true, min: 1, max: 5 },
  title:   { type: String, maxlength: 100 },
  comment: { type: String, maxlength: 1000 },

  categories: {
    punctuality:    { type: Number, min: 1, max: 5 },
    communication:  { type: Number, min: 1, max: 5 },
    expertise:      { type: Number, min: 1, max: 5 },
    overallSatisfaction: { type: Number, min: 1, max: 5 },
  },

  isVerified: { type: Boolean, default: false },
  isVisible:  { type: Boolean, default: true },
  helpfulCount: { type: Number, default: 0 },
  reportedBy:   [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],

  doctorResponse: {
    text: String,
    respondedAt: Date,
  },
}, { timestamps: true });

reviewSchema.index({ doctor: 1, rating: -1 });
reviewSchema.index({ patient: 1 });
reviewSchema.index({ appointment: 1 }, { unique: true });

// ─── Prescription ───────────────────────────────────────────
const medicationSchema = new mongoose.Schema({
  name: { type: String, required: true },
  dosage: { type: String, required: true },
  frequency: { type: String, required: true },
  duration: { type: String, required: true },
  instructions: { type: String },
  quantity: { type: Number },
}, { _id: false });

const prescriptionSchema = new mongoose.Schema({
  prescriptionId: { type: String, default: () => `RX-${uuidv4().slice(0,8).toUpperCase()}`, unique: true },
  appointment: { type: mongoose.Schema.Types.ObjectId, ref: 'Appointment', required: true },
  patient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  doctor:  { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor', required: true },

  diagnosis:   [{ type: String }],
  symptoms:    [{ type: String }],
  medications: [medicationSchema],

  labTests:    [{ type: String }],
  followUpDate: { type: Date },
  advice:      { type: String },
  nextVisit:   { type: Date },

  pdfUrl: { type: String },
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

// ─── AI Chat ────────────────────────────────────────────────
const aiChatSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  sessionId: { type: String, required: true, default: () => uuidv4() },

  messages: [{
    role: { type: String, enum: ['user', 'assistant', 'system'], required: true },
    content: { type: String, required: true },
    timestamp: { type: Date, default: Date.now },
    tokens: { type: Number },
  }],

  symptoms: [{ type: String }],
  possibleConditions: [{ type: String }],
  urgencyLevel: { type: String, enum: ['low', 'medium', 'high', 'emergency'] },
  recommendedSpecialization: [{ type: String }],

  isActive: { type: Boolean, default: true },
  totalTokensUsed: { type: Number, default: 0 },
}, { timestamps: true });

aiChatSchema.index({ user: 1, createdAt: -1 });
aiChatSchema.index({ sessionId: 1 }, { unique: true });

// ─── Notification ────────────────────────────────────────────
const notificationSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  type: {
    type: String,
    enum: [
      'appointment_booked', 'appointment_confirmed', 'appointment_cancelled',
      'appointment_reminder', 'appointment_completed', 'payment_success',
      'payment_failed', 'prescription_ready', 'review_request',
      'doctor_approved', 'doctor_rejected', 'new_message', 'general',
    ],
  },
  title:   { type: String, required: true },
  message: { type: String, required: true },
  data:    { type: mongoose.Schema.Types.Mixed },
  isRead:  { type: Boolean, default: false },
  readAt:  { type: Date },
  channels: {
    inApp: { type: Boolean, default: true },
    email: { type: Boolean, default: false },
    sms:   { type: Boolean, default: false },
    push:  { type: Boolean, default: false },
  },
}, { timestamps: true });

notificationSchema.index({ user: 1, isRead: 1, createdAt: -1 });

module.exports = {
  Payment: mongoose.model('Payment', paymentSchema),
  Review: mongoose.model('Review', reviewSchema),
  Prescription: mongoose.model('Prescription', prescriptionSchema),
  AIChat: mongoose.model('AIChat', aiChatSchema),
  Notification: mongoose.model('Notification', notificationSchema),
};
