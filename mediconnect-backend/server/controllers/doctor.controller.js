const Doctor = require('../models/Doctor');
const User = require('../models/User');
const Appointment = require('../models/Appointment');
const { Review } = require('../models/index');
const { AppError } = require('../middleware/errorHandler');
const cloudinary = require('../config/cloudinary');

// ─── Search Doctors ────────────────────────────────────────────
exports.searchDoctors = async (req, res, next) => {
  try {
    const {
      specialization, city, minFee, maxFee, minRating,
      language, gender, availability, page = 1, limit = 12, sortBy = 'rating',
    } = req.query;

    const matchQuery = { verificationStatus: 'approved', acceptingNewPatients: true };

    if (specialization) matchQuery.specialization = { $in: [new RegExp(specialization, 'i')] };
    if (city) matchQuery['clinicAddress.city'] = new RegExp(city, 'i');
    if (minFee || maxFee) {
      matchQuery.consultationFee = {};
      if (minFee) matchQuery.consultationFee.$gte = Number(minFee);
      if (maxFee) matchQuery.consultationFee.$lte = Number(maxFee);
    }
    if (minRating) matchQuery.rating = { $gte: Number(minRating) };
    if (language) matchQuery.languages = { $in: [new RegExp(language, 'i')] };
    if (availability === 'video') matchQuery.videoConsultationAvailable = true;

    const sortOptions = {
      rating: { rating: -1 },
      fee_low: { consultationFee: 1 },
      fee_high: { consultationFee: -1 },
      experience: { experience: -1 },
    };

    const total = await Doctor.countDocuments(matchQuery);
    const doctors = await Doctor.find(matchQuery)
      .populate({ path: 'user', match: gender ? { gender } : {}, select: 'firstName lastName avatar email' })
      .sort(sortOptions[sortBy] || { rating: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    const filtered = doctors.filter(d => d.user !== null);

    res.status(200).json({
      success: true,
      data: filtered,
      pagination: { total: filtered.length, page: Number(page), pages: Math.ceil(total / limit) },
    });
  } catch (err) {
    next(err);
  }
};

// ─── Get Doctor Profile ────────────────────────────────────────
exports.getDoctorProfile = async (req, res, next) => {
  try {
    const doctor = await Doctor.findById(req.params.id)
      .populate('user', 'firstName lastName email phone avatar gender');
    if (!doctor) return next(new AppError('Doctor not found.', 404));

    const reviews = await Review.find({ doctor: doctor._id, isVisible: true })
      .populate('patient', 'firstName lastName avatar')
      .sort({ createdAt: -1 })
      .limit(10);

    res.status(200).json({ success: true, data: { ...doctor.toObject(), reviews } });
  } catch (err) {
    next(err);
  }
};

// ─── Create/Update Doctor Profile ────────────────────────────
exports.createOrUpdateProfile = async (req, res, next) => {
  try {
    let doctor = await Doctor.findOne({ user: req.user._id });

    if (doctor) {
      doctor = await Doctor.findOneAndUpdate(
        { user: req.user._id },
        { ...req.body },
        { new: true, runValidators: true }
      ).populate('user', 'firstName lastName email phone avatar');
    } else {
      doctor = await Doctor.create({ user: req.user._id, ...req.body });
      await doctor.populate('user', 'firstName lastName email phone avatar');
    }

    res.status(200).json({ success: true, data: doctor });
  } catch (err) {
    next(err);
  }
};

// ─── Get My Profile (Doctor) ──────────────────────────────────
exports.getMyProfile = async (req, res, next) => {
  try {
    const doctor = await Doctor.findOne({ user: req.user._id })
      .populate('user', 'firstName lastName email phone avatar gender');
    if (!doctor) return next(new AppError('Doctor profile not found. Please complete your profile.', 404));
    res.status(200).json({ success: true, data: doctor });
  } catch (err) {
    next(err);
  }
};

// ─── Upload Verification Documents ───────────────────────────
exports.uploadDocuments = async (req, res, next) => {
  try {
    const doctor = await Doctor.findOne({ user: req.user._id });
    if (!doctor) return next(new AppError('Doctor profile not found.', 404));

    // Files uploaded via multer/cloudinary
    const docs = req.files?.map(f => ({
      type: f.originalname,
      url: f.path,
      uploadedAt: new Date(),
    })) || [];

    doctor.verificationDocuments.push(...docs);
    doctor.verificationStatus = 'under_review';
    await doctor.save();

    res.status(200).json({ success: true, data: doctor.verificationDocuments });
  } catch (err) {
    next(err);
  }
};

// ─── Update Availability ──────────────────────────────────────
exports.updateAvailability = async (req, res, next) => {
  try {
    const doctor = await Doctor.findOneAndUpdate(
      { user: req.user._id },
      { availability: req.body.availability },
      { new: true, runValidators: true }
    );
    if (!doctor) return next(new AppError('Doctor profile not found.', 404));
    res.status(200).json({ success: true, data: doctor.availability });
  } catch (err) {
    next(err);
  }
};

// ─── Get Doctor Dashboard Stats ───────────────────────────────
exports.getDashboardStats = async (req, res, next) => {
  try {
    const doctor = await Doctor.findOne({ user: req.user._id });
    if (!doctor) return next(new AppError('Doctor profile not found.', 404));

    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfWeek = new Date(now.setDate(now.getDate() - now.getDay()));

    const [totalAppts, monthAppts, todayAppts, pendingAppts] = await Promise.all([
      Appointment.countDocuments({ doctor: doctor._id }),
      Appointment.countDocuments({ doctor: doctor._id, createdAt: { $gte: startOfMonth } }),
      Appointment.countDocuments({
        doctor: doctor._id,
        appointmentDate: {
          $gte: new Date(new Date().setHours(0,0,0,0)),
          $lte: new Date(new Date().setHours(23,59,59,999)),
        },
        status: { $in: ['confirmed', 'pending'] },
      }),
      Appointment.countDocuments({ doctor: doctor._id, status: 'pending' }),
    ]);

    const recentAppointments = await Appointment.find({ doctor: doctor._id })
      .populate('patient', 'firstName lastName avatar')
      .sort({ appointmentDate: -1 })
      .limit(5);

    const monthlyRevenue = await Appointment.aggregate([
      { $match: { doctor: doctor._id, paymentStatus: 'paid', createdAt: { $gte: startOfMonth } } },
      { $group: { _id: null, total: { $sum: '$fee' } } },
    ]);

    res.status(200).json({
      success: true,
      data: {
        stats: {
          totalAppointments: totalAppts,
          monthAppointments: monthAppts,
          todayAppointments: todayAppts,
          pendingAppointments: pendingAppts,
          rating: doctor.rating,
          totalReviews: doctor.totalReviews,
          monthlyRevenue: monthlyRevenue[0]?.total || 0,
        },
        recentAppointments,
      },
    });
  } catch (err) {
    next(err);
  }
};

// ─── Get Specializations List ─────────────────────────────────
exports.getSpecializations = async (req, res, next) => {
  try {
    const specializations = await Doctor.distinct('specialization', { verificationStatus: 'approved' });
    res.status(200).json({ success: true, data: specializations });
  } catch (err) {
    next(err);
  }
};
