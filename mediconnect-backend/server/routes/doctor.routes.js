const express = require('express');
const router  = express.Router();
const ctrl    = require('../controllers/doctor.controller');
const { protect, authorize } = require('../middleware/auth');
const mongoose = require('mongoose');

router.get('/search',          ctrl.searchDoctors);
router.get('/specializations', ctrl.getSpecializations);
router.get('/my-profile',      protect, authorize('doctor'), ctrl.getMyProfile);
router.get('/dashboard',       protect, authorize('doctor'), ctrl.getDashboardStats);
router.post('/profile',        protect, authorize('doctor'), ctrl.createOrUpdateProfile);
router.post('/documents',      protect, authorize('doctor'), ctrl.uploadDocuments);

// ── Availability — clean _id before saving ────────────────────
router.put('/availability', protect, authorize('doctor'), async (req, res, next) => {
  try {
    const Doctor = require('../models/Doctor');

    // Clean each slot — remove fake _id, keep only valid fields
    const cleaned = (req.body.availability || []).map(slot => ({
      day:          slot.day,
      startTime:    slot.startTime,
      endTime:      slot.endTime,
      slotDuration: Number(slot.slotDuration) || 30,
      isActive:     slot.isActive !== false,
    }))

    const doctor = await Doctor.findOneAndUpdate(
      { user: req.user._id },
      { $set: { availability: cleaned } },
      { new: true, runValidators: true }
    )

    if (!doctor) {
      return res.status(404).json({ success: false, message: 'Doctor profile not found.' })
    }

    res.status(200).json({ success: true, data: doctor.availability })

  } catch (err) {
    console.error('Availability error:', err.message)
    res.status(500).json({ success: false, message: err.message })
  }
})

router.get('/:id', ctrl.getDoctorProfile);

module.exports = router;