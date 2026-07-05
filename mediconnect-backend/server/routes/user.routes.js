const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
// const express = require('express');
// const router  = express.Router();
const User    = require('../models/User');
const Doctor  = require('../models/Doctor');
const Appointment = require('../models/Appointment');

// ── Public stats — no auth needed ────────────────────────────
router.get('/public-stats', async (req, res) => {
  try {
    const [
      totalPatients,
      totalDoctors,
      totalAppointments,
      onlineDoctors,
    ] = await Promise.all([
      User.countDocuments({ role: 'patient', isActive: true }),
      Doctor.countDocuments({ verificationStatus: 'approved' }),
      Appointment.countDocuments({ status: 'completed' }),
      Doctor.countDocuments({ verificationStatus: 'approved', isOnline: true }),
    ])

    res.json({
      success: true,
      data: {
        totalPatients,
        totalDoctors,
        totalAppointments,
        onlineDoctors,
      },
    })
  } catch (err) {
    res.status(500).json({ success: false, message: err.message })
  }
})

// rest of your routes below...
router.get('/profile', protect, (req, res) => {
  res.json({ success: true, data: req.user })
})

// ... keep all existing routes
// module.exports = router

router.get('/profile', protect, (req, res) => {
  res.json({ success: true, data: req.user });
});

router.put('/profile', protect, async (req, res, next) => {
  try {
    const User = require('../models/User');
    const user = await User.findByIdAndUpdate(req.user._id, req.body, { new: true, runValidators: true });
    res.json({ success: true, data: user });
  } catch (err) { next(err); }
});

router.get('/dashboard', protect, async (req, res, next) => {
  try {
    const Appointment = require('../models/Appointment');
    const upcoming = await Appointment.find({
      patient: req.user._id,
      status: { $in: ['pending', 'confirmed'] },
      appointmentDate: { $gte: new Date() },
    }).populate({ path: 'doctor', populate: { path: 'user', select: 'firstName lastName avatar' } })
      .sort({ appointmentDate: 1 }).limit(5);
    res.json({ success: true, data: { upcomingAppointments: upcoming } });
  } catch (err) { next(err); }
});

module.exports = router;