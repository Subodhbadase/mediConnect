const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const { Prescription } = require('../models/index');

router.post('/', protect, authorize('doctor'), async (req, res, next) => {
  try {
    const rx = await Prescription.create(req.body);
    res.status(201).json({ success: true, data: rx });
  } catch (err) { next(err); }
});

router.get('/my', protect, async (req, res, next) => {
  try {
    const rxs = await Prescription.find({ patient: req.user._id })
      .populate({ path: 'doctor', populate: { path: 'user', select: 'firstName lastName' } })
      .sort({ createdAt: -1 });
    res.json({ success: true, data: rxs });
  } catch (err) { next(err); }
});

router.get('/:id', protect, async (req, res, next) => {
  try {
    const rx = await Prescription.findById(req.params.id)
      .populate('patient', 'firstName lastName')
      .populate({ path: 'doctor', populate: { path: 'user', select: 'firstName lastName' } });
    if (!rx) return res.status(404).json({ success: false, message: 'Not found' });
    res.json({ success: true, data: rx });
  } catch (err) { next(err); }
});

module.exports = router;