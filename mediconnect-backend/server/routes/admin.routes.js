const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const Doctor = require('../models/Doctor');
const User = require('../models/User');
const Appointment = require('../models/Appointment');
const { Payment } = require('../models/index');

const admin = [protect, authorize('admin')];

router.get('/dashboard', ...admin, async (req, res, next) => {
  try {
    const [totalUsers, totalDoctors, totalAppointments, pendingDoctors, revenueResult] = await Promise.all([
      User.countDocuments({ role: 'patient' }),
      Doctor.countDocuments({ verificationStatus: 'approved' }),
      Appointment.countDocuments(),
      Doctor.find({ verificationStatus: 'pending' }).populate('user', 'firstName lastName email').limit(5),
      Payment.aggregate([{ $match: { status: 'completed' } }, { $group: { _id: null, total: { $sum: '$amount' } } }]),
    ]);
    res.json({ success: true, data: {
      stats: { totalUsers, totalDoctors, totalAppointments, totalRevenue: revenueResult[0]?.total || 0, pendingDoctors: pendingDoctors.length },
      pendingDoctors,
    }});
  } catch (err) { next(err); }
});

router.get('/users', ...admin, async (req, res, next) => {
  try {
    const { search, role, page = 1, limit = 50 } = req.query;
    const query = {};
    if (role) query.role = role;
    if (search) query.$or = [{ firstName: new RegExp(search, 'i') }, { lastName: new RegExp(search, 'i') }, { email: new RegExp(search, 'i') }];
    const users = await User.find(query).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(Number(limit));
    const total = await User.countDocuments(query);
    res.json({ success: true, data: users, pagination: { total, page: Number(page), pages: Math.ceil(total / limit) } });
  } catch (err) { next(err); }
});

router.put('/users/:id', ...admin, async (req, res, next) => {
  try {
    const user = await User.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json({ success: true, data: user });
  } catch (err) { next(err); }
});

router.get('/doctors', ...admin, async (req, res, next) => {
  try {
    const { status = 'pending', search, page = 1, limit = 50 } = req.query;
    const query = { verificationStatus: status };
    const doctors = await Doctor.find(query).populate('user', 'firstName lastName email phone').sort({ createdAt: -1 }).skip((page - 1) * limit).limit(Number(limit));
    const total = await Doctor.countDocuments(query);
    res.json({ success: true, data: doctors, pagination: { total, page: Number(page), pages: Math.ceil(total / limit) } });
  } catch (err) { next(err); }
});

router.patch('/doctors/:id/approve', ...admin, async (req, res, next) => {
  try {
    const doctor = await Doctor.findByIdAndUpdate(req.params.id,
      { verificationStatus: 'approved', verifiedBy: req.user._id, verifiedAt: new Date() },
      { new: true }
    ).populate('user', 'firstName lastName email');
    res.json({ success: true, data: doctor });
  } catch (err) { next(err); }
});

router.patch('/doctors/:id/reject', ...admin, async (req, res, next) => {
  try {
    const doctor = await Doctor.findByIdAndUpdate(req.params.id,
      { verificationStatus: 'rejected', rejectionReason: req.body.reason },
      { new: true }
    );
    res.json({ success: true, data: doctor });
  } catch (err) { next(err); }
});

router.get('/appointments', ...admin, async (req, res, next) => {
  try {
    const { status, page = 1, limit = 15 } = req.query;
    const query = status ? { status } : {};
    const appointments = await Appointment.find(query)
      .populate('patient', 'firstName lastName email')
      .populate({ path: 'doctor', populate: { path: 'user', select: 'firstName lastName' } })
      .sort({ createdAt: -1 }).skip((page - 1) * limit).limit(Number(limit));
    const total = await Appointment.countDocuments(query);
    res.json({ success: true, data: appointments, pagination: { total, page: Number(page), pages: Math.ceil(total / limit) } });
  } catch (err) { next(err); }
});

router.get('/payments', ...admin, async (req, res, next) => {
  try {
    const { page = 1, limit = 15 } = req.query;
    const payments = await Payment.find()
      .populate('patient', 'firstName lastName')
      .populate('doctor', 'firstName lastName')
      .sort({ createdAt: -1 }).skip((page - 1) * limit).limit(Number(limit));
    const total = await Payment.countDocuments();
    const [rev] = await Payment.aggregate([{ $match: { status: 'completed' } }, { $group: { _id: null, total: { $sum: '$amount' }, count: { $sum: 1 } } }]);
    res.json({ success: true, data: payments, summary: { total: rev?.total || 0, completed: rev?.count || 0, refunded: 0 }, pagination: { total, page: Number(page), pages: Math.ceil(total / limit) } });
  } catch (err) { next(err); }
});

router.get('/analytics', ...admin, async (req, res, next) => {
  try {
    const [totalUsers, totalAppointments, completedAppointments] = await Promise.all([
      User.countDocuments(),
      Appointment.countDocuments(),
      Appointment.countDocuments({ status: 'completed' }),
    ]);
    const [rev] = await Payment.aggregate([{ $match: { status: 'completed' } }, { $group: { _id: null, total: { $sum: '$amount' } } }]);
    res.json({ success: true, data: {
      totalRevenue: rev?.total || 0,
      newUsers: totalUsers,
      totalAppointments,
      completionRate: totalAppointments ? Math.round((completedAppointments / totalAppointments) * 100) : 0,
      appointmentsByType: [{ name: 'Video', value: 60 }, { name: 'In-Person', value: 30 }, { name: 'Chat', value: 10 }],
      revenueTrend: [],
      userGrowth: [],
      topSpecializations: [],
    }});
  } catch (err) { next(err); }
});

module.exports = router;