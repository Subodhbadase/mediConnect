const mongoose = require('mongoose');

// const timeSlotSchema = new mongoose.Schema({
//   day: { type: String, enum: ['monday','tuesday','wednesday','thursday','friday','saturday','sunday'], required: true },
//   startTime: { type: String, required: true },  // "09:00"
//   endTime:   { type: String, required: true },  // "17:00"
//   slotDuration: { type: Number, default: 30 },  // minutes
//   isActive: { type: Boolean, default: true },
// }, { _id: true });
const timeSlotSchema = new mongoose.Schema({
  day:          {
    type:     String,
    enum:     ['monday','tuesday','wednesday','thursday','friday','saturday','sunday'],
    required: true,
  },
  startTime:    { type: String, required: true },
  endTime:      { type: String, required: true },
  slotDuration: { type: Number, default: 30    },
  isActive:     { type: Boolean, default: true },
})
// No _id: false here — let mongoose handle it properly

const educationSchema = new mongoose.Schema({
  degree: { type: String, required: true },
  institution: { type: String, required: true },
  year: { type: Number, required: true },
  country: { type: String },
}, { _id: false });

const experienceSchema = new mongoose.Schema({
  hospital: { type: String, required: true },
  position: { type: String, required: true },
  from: { type: Date, required: true },
  to: { type: Date },
  isCurrent: { type: Boolean, default: false },
}, { _id: false });

const doctorSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },

  // Professional Info
  specialization: [{ type: String, required: true }],
  subSpecialization: [{ type: String }],
  registrationNumber: { type: String, required: true, unique: true },
  registrationCouncil: { type: String, required: true },
  experience: { type: Number, required: true },  // years

  // Education & Experience
  education: [educationSchema],
  workExperience: [experienceSchema],

  // Clinic/Hospital
  clinicName: { type: String },
  clinicAddress: {
    street: String, city: String, state: String,
    country: { type: String, default: 'India' }, pincode: String,
    coordinates: { lat: Number, lng: Number },
  },

  // Fees
  consultationFee: { type: Number, required: true, min: 0 },
  followUpFee: { type: Number },
  videoConsultationFee: { type: Number },

  // Availability
  availability: [timeSlotSchema],
  unavailableDates: [{ type: Date }],  // holidays/leaves

  // Verification
  verificationStatus: {
    type: String,
    enum: ['pending', 'under_review', 'approved', 'rejected', 'suspended'],
    default: 'pending',
  },
  verificationDocuments: [{
    type: { type: String },
    url: String,
    uploadedAt: { type: Date, default: Date.now },
  }],
  verifiedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  verifiedAt: { type: Date },
  rejectionReason: { type: String },

  // Stats
  totalAppointments: { type: Number, default: 0 },
  totalPatients: { type: Number, default: 0 },
  rating: { type: Number, default: 0, min: 0, max: 5 },
  totalReviews: { type: Number, default: 0 },

  // Services
  languages: [{ type: String }],
  servicesOffered: [{ type: String }],
  about: { type: String, maxlength: 2000 },

  // Online Status
  isOnline: { type: Boolean, default: false },
  acceptingNewPatients: { type: Boolean, default: true },
  videoConsultationAvailable: { type: Boolean, default: true },

}, { timestamps: true });

// Indexes
doctorSchema.index({ specialization: 1 });
doctorSchema.index({ verificationStatus: 1 });
doctorSchema.index({ 'clinicAddress.city': 1 });
doctorSchema.index({ consultationFee: 1 });
doctorSchema.index({ rating: -1 });

module.exports = mongoose.model('Doctor', doctorSchema);
