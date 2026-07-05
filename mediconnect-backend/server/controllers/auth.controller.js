require('dotenv').config();
const jwt    = require('jsonwebtoken');
const crypto = require('crypto');
const User   = require('../models/User');

// ── Make tokens ───────────────────────────────────────────────
const makeAccessToken = (id, role) =>
  jwt.sign({ id, role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || '15m',
  });

const makeRefreshToken = (id) =>
  jwt.sign({ id }, process.env.JWT_REFRESH_SECRET, {
    expiresIn: process.env.JWT_REFRESH_EXPIRE || '7d',
  });

// ── Send tokens in response ───────────────────────────────────
const sendTokens = async (user, statusCode, res) => {
  const accessToken  = makeAccessToken(user._id, user.role);
  const refreshToken = makeRefreshToken(user._id);

  if (!user.refreshTokens) user.refreshTokens = [];
  user.refreshTokens.push({ token: refreshToken });
  if (user.refreshTokens.length > 5) {
    user.refreshTokens = user.refreshTokens.slice(-5);
  }
  user.lastLogin = new Date();
  await user.save({ validateBeforeSave: false });

  return res.status(statusCode).json({
    success: true,
    accessToken,
    refreshToken,
    user: {
      _id:             user._id,
      firstName:       user.firstName,
      lastName:        user.lastName,
      email:           user.email,
      role:            user.role,
      phone:           user.phone    || '',
      avatar:          user.avatar   || null,
      isEmailVerified: user.isEmailVerified,
      isActive:        user.isActive,
    },
  });
};

// ── REGISTER ──────────────────────────────────────────────────
exports.register = async (req, res, next) => {
  try {
    const { firstName, lastName, email, password, phone, role } = req.body;

    if (!firstName || !lastName || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please fill in all required fields.',
      });
    }

    const exists = await User.findOne({ email: email.toLowerCase().trim() });
    if (exists) {
      return res.status(400).json({
        success: false,
        message: 'This email is already registered. Please log in.',
      });
    }

    const user = await User.create({
      firstName:       firstName.trim(),
      lastName:        lastName.trim(),
      email:           email.toLowerCase().trim(),
      password,
      phone:           phone || '',
      role:            role  || 'patient',
      isEmailVerified: true,
      isActive:        true,
      refreshTokens:   [],
    });

    return await sendTokens(user, 201, res);

  } catch (err) {
    console.error('❌ Register error:', err.message);
    if (err.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'Email already exists.',
      });
    }
    return res.status(500).json({
      success: false,
      message: 'Registration failed: ' + err.message,
    });
  }
};

// ── LOGIN ─────────────────────────────────────────────────────
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide email and password.',
      });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() })
      .select('+password +refreshTokens');

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'No account found with this email.',
      });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Incorrect password.',
      });
    }

    if (!user.isActive) {
      return res.status(401).json({
        success: false,
        message: 'Account deactivated. Please contact support.',
      });
    }

    return await sendTokens(user, 200, res);

  } catch (err) {
    console.error('❌ Login error:', err.message);
    return res.status(500).json({
      success: false,
      message: 'Login failed: ' + err.message,
    });
  }
};

// ── REFRESH TOKEN ─────────────────────────────────────────────
exports.refreshToken = async (req, res, next) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) {
      return res.status(400).json({ success: false, message: 'Refresh token required.' });
    }

    let decoded;
    try {
      decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
    } catch {
      return res.status(401).json({ success: false, message: 'Invalid refresh token.' });
    }

    const user = await User.findById(decoded.id).select('+refreshTokens');
    if (!user) {
      return res.status(401).json({ success: false, message: 'User not found.' });
    }

    const valid = user.refreshTokens.find(t => t.token === refreshToken);
    if (!valid) {
      return res.status(401).json({ success: false, message: 'Refresh token expired. Please login again.' });
    }

    user.refreshTokens = user.refreshTokens.filter(t => t.token !== refreshToken);
    return await sendTokens(user, 200, res);

  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// ── LOGOUT ────────────────────────────────────────────────────
exports.logout = async (req, res, next) => {
  try {
    const { refreshToken } = req.body;
    const user = await User.findById(req.user._id).select('+refreshTokens');
    if (user) {
      user.refreshTokens = (user.refreshTokens || []).filter(t => t.token !== refreshToken);
      await user.save({ validateBeforeSave: false });
    }
    return res.status(200).json({ success: true, message: 'Logged out.' });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// ── GET ME ────────────────────────────────────────────────────
exports.getMe = async (req, res) => {
  return res.status(200).json({ success: true, user: req.user });
};

// ── VERIFY EMAIL ──────────────────────────────────────────────
exports.verifyEmail = async (req, res, next) => {
  try {
    const hashed = crypto.createHash('sha256').update(req.params.token).digest('hex');
    const user   = await User.findOne({
      emailVerificationToken:   hashed,
      emailVerificationExpires: { $gt: Date.now() },
    });
    if (!user) {
      return res.status(400).json({ success: false, message: 'Invalid or expired token.' });
    }
    user.isEmailVerified          = true;
    user.emailVerificationToken   = undefined;
    user.emailVerificationExpires = undefined;
    await user.save({ validateBeforeSave: false });
    return res.status(200).json({ success: true, message: 'Email verified.' });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// ── FORGOT PASSWORD ───────────────────────────────────────────
exports.forgotPassword = async (req, res, next) => {
  try {
    const user = await User.findOne({ email: req.body.email });
    if (!user) {
      return res.status(404).json({ success: false, message: 'No account with that email.' });
    }
    const token = crypto.randomBytes(32).toString('hex');
    user.passwordResetToken   = crypto.createHash('sha256').update(token).digest('hex');
    user.passwordResetExpires = Date.now() + 15 * 60 * 1000;
    await user.save({ validateBeforeSave: false });
    return res.status(200).json({ success: true, message: 'Reset link sent to email.', token });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// ── RESET PASSWORD ────────────────────────────────────────────
exports.resetPassword = async (req, res, next) => {
  try {
    const hashed = crypto.createHash('sha256').update(req.params.token).digest('hex');
    const user   = await User.findOne({
      passwordResetToken:   hashed,
      passwordResetExpires: { $gt: Date.now() },
    }).select('+password');
    if (!user) {
      return res.status(400).json({ success: false, message: 'Invalid or expired token.' });
    }
    user.password             = req.body.password;
    user.passwordResetToken   = undefined;
    user.passwordResetExpires = undefined;
    user.refreshTokens        = [];
    await user.save();
    return res.status(200).json({ success: true, message: 'Password reset. Please login.' });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// ── CHANGE PASSWORD ───────────────────────────────────────────
exports.changePassword = async (req, res, next) => {
  try {
    const user    = await User.findById(req.user._id).select('+password');
    const isMatch = await user.comparePassword(req.body.currentPassword);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Current password incorrect.' });
    }
    user.password = req.body.newPassword;
    await user.save();
    return res.status(200).json({ success: true, message: 'Password changed.' });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};