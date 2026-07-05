const mongoose = require('mongoose');
const bcrypt   = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    firstName: {
      type:     String,
      required: [true, 'First name is required'],
      trim:     true,
    },
    lastName: {
      type:     String,
      required: [true, 'Last name is required'],
      trim:     true,
    },
    email: {
      type:      String,
      required:  [true, 'Email is required'],
      unique:    true,
      lowercase: true,
      trim:      true,
    },
    password: {
      type:      String,
      required:  [true, 'Password is required'],
      minlength: 6,
      select:    false,
    },
    phone:  { type: String, default: '' },
    role:   { type: String, enum: ['patient', 'doctor', 'admin'], default: 'patient' },
    avatar: { type: String, default: null },

    gender:     { type: String, enum: ['male', 'female', 'other', ''], default: '' },
    dateOfBirth:{ type: Date },
    bloodGroup: { type: String, default: '' },
    allergies:  [String],

    address: {
      street:  { type: String, default: '' },
      city:    { type: String, default: '' },
      state:   { type: String, default: '' },
      country: { type: String, default: 'India' },
      pincode: { type: String, default: '' },
    },

    isEmailVerified: { type: Boolean, default: true },
    isActive:        { type: Boolean, default: true  },

    emailVerificationToken:   { type: String, select: false },
    emailVerificationExpires: { type: Date,   select: false },
    passwordResetToken:       { type: String, select: false },
    passwordResetExpires:     { type: Date,   select: false },

    refreshTokens: [
      {
        token:     String,
        createdAt: { type: Date, default: Date.now },
      },
    ],

    lastLogin: Date,
  },
  { timestamps: true }
);

// ── Hash password before save ─────────────────────────────────
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  try {
    this.password = await bcrypt.hash(this.password, 12);
    next();
  } catch (err) {
    next(err);
  }
});

// ── Compare password ──────────────────────────────────────────
userSchema.methods.comparePassword = async function (candidate) {
  return bcrypt.compare(candidate, this.password);
};

// ── fullName virtual ──────────────────────────────────────────
userSchema.virtual('fullName').get(function () {
  return this.firstName + ' ' + this.lastName;
});

// ── Remove secrets from JSON output ──────────────────────────
userSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.password;
  delete obj.refreshTokens;
  delete obj.emailVerificationToken;
  delete obj.emailVerificationExpires;
  delete obj.passwordResetToken;
  delete obj.passwordResetExpires;
  return obj;
};

module.exports = mongoose.model('User', userSchema);