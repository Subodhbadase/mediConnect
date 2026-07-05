const mongoose = require('mongoose');
const { v4: uuidv4 } = require('uuid');

const appointmentSchema = new mongoose.Schema({
  appointmentId: { type: String, default: () => `APT-${uuidv4().slice(0,8).toUpperCase()}`, unique: true },
  patient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  doctor:  { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor', required: true },

  // Scheduling
  appointmentDate: { type: Date, required: true },
  startTime: { type: String, required: true },  // "10:00"
  endTime:   { type: String, required: true },  // "10:30"
  duration:  { type: Number, default: 30 },     // minutes

  // Type
  type: { type: String, enum: ['in-person', 'video', 'chat'], default: 'video' },

  // Status
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'cancelled', 'completed', 'no-show', 'rescheduled'],
    default: 'pending',
  },

  // Medical Info
  symptoms: [{ type: String }],
  notes:    { type: String, maxlength: 1000 },
  priority: { type: String, enum: ['low', 'medium', 'high', 'emergency'], default: 'medium' },

  // Prescription
  prescription: { type: mongoose.Schema.Types.ObjectId, ref: 'Prescription' },

  // Video Call
  videoRoomId: { type: String },
  videoToken: { type: String },
  videoJoinedAt: { type: Date },
  videoEndedAt: { type: Date },

  // Payment
  payment: { type: mongoose.Schema.Types.ObjectId, ref: 'Payment' },
  paymentStatus: { type: String, enum: ['pending', 'paid', 'refunded', 'failed'], default: 'pending' },
  fee: { type: Number, required: true },

  // Cancellation
  cancelledBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  cancellationReason: { type: String },
  cancelledAt: { type: Date },

  // Reschedule
  rescheduledFrom: { type: mongoose.Schema.Types.ObjectId, ref: 'Appointment' },
  rescheduledAt: { type: Date },

  // Reminders
  reminderSent: { type: Boolean, default: false },
  reminderSentAt: { type: Date },

  // Follow-up
  followUpRequired: { type: Boolean, default: false },
  followUpDate: { type: Date },

  // Chat messages embedded (for quick retrieval)
  chatMessages: [{
    sender: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    message: { type: String, required: true },
    messageType: { type: String, enum: ['text', 'image', 'file'], default: 'text' },
    fileUrl: String,
    readAt: Date,
    sentAt: { type: Date, default: Date.now },
  }],

}, { timestamps: true });

// Indexes
appointmentSchema.index({ patient: 1, appointmentDate: -1 });
appointmentSchema.index({ doctor: 1, appointmentDate: 1 });
appointmentSchema.index({ status: 1 });
appointmentSchema.index({ appointmentDate: 1, startTime: 1 });
appointmentSchema.index({ paymentStatus: 1 });

module.exports = mongoose.model('Appointment', appointmentSchema);
