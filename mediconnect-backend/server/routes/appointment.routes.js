const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/appointment.controller');
const { protect, authorize } = require('../middleware/auth');

router.get('/slots',         protect, ctrl.getAvailableSlots);
router.post('/',             protect, authorize('patient'), ctrl.bookAppointment);
router.get('/my',            protect, ctrl.getMyAppointments);
router.get('/doctor',        protect, authorize('doctor'), ctrl.getDoctorAppointments);
router.get('/:id',           protect, ctrl.getAppointment);
router.patch('/:id/status',  protect, ctrl.updateStatus);
router.put('/:id/reschedule',protect, ctrl.reschedule);

router.post('/:id/chat', protect, async (req, res, next) => {
  try {
    const Appointment = require('../models/Appointment');
    const appt = await Appointment.findByIdAndUpdate(
      req.params.id,
      { $push: { chatMessages: { sender: req.user._id, message: req.body.message, sentAt: new Date() } } },
      { new: true }
    );
    res.json({ success: true, data: appt.chatMessages });
  } catch (err) { next(err); }
});

module.exports = router;