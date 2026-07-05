const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const User = require('../models/User');
const { Payment } = require('../models/index');
const { AppError } = require('../middleware/errorHandler');
const { createNotification, notifyUser } = require('../services/notification.service');
const emailService = require('../services/email.service');
const smsService = require('../services/sms.service');
const { generateVideoToken } = require('../services/video.service');
const { v4: uuidv4 } = require('uuid');

// ─── Book Appointment ─────────────────────────────────────────
exports.bookAppointment = async (req, res, next) => {
  try {
    const { doctorId, appointmentDate, startTime, type, symptoms, notes, priority } = req.body;

    const doctor = await Doctor.findById(doctorId).populate('user');
    if (!doctor) return next(new AppError('Doctor not found.', 404));
    if (doctor.verificationStatus !== 'approved') return next(new AppError('Doctor is not available.', 400));

    // Check slot availability
    const existingAppt = await Appointment.findOne({
      doctor: doctorId,
      appointmentDate: new Date(appointmentDate),
      startTime,
      status: { $in: ['pending', 'confirmed'] },
    });
    if (existingAppt) return next(new AppError('This time slot is already booked.', 400));

    // Calculate end time (30 min default)
    const [h, m] = startTime.split(':').map(Number);
    const endDate = new Date(0, 0, 0, h, m + (doctor.slotDuration || 30));
    const endTime = `${String(endDate.getHours()).padStart(2,'0')}:${String(endDate.getMinutes()).padStart(2,'0')}`;

    const fee = type === 'video' ? (doctor.videoConsultationFee || doctor.consultationFee) : doctor.consultationFee;

    const appointment = await Appointment.create({
      patient: req.user._id,
      doctor: doctorId,
      appointmentDate: new Date(appointmentDate),
      startTime,
      endTime,
      type,
      symptoms,
      notes,
      priority,
      fee,
    });

    // Notify doctor
    await createNotification(
      doctor.user._id,
      'appointment_booked',
      'New Appointment Request',
      `${req.user.fullName} has booked an appointment on ${new Date(appointmentDate).toLocaleDateString()}.`,
      { appointmentId: appointment._id }
    );

    // Notify patient
    await createNotification(
      req.user._id,
      'appointment_booked',
      'Appointment Booked',
      `Your appointment with Dr. ${doctor.user.fullName} has been booked.`,
      { appointmentId: appointment._id }
    );

    await emailService.sendAppointmentConfirmation(req.user, doctor, appointment);

    const populated = await appointment.populate([
      { path: 'patient', select: 'firstName lastName email phone avatar' },
      { path: 'doctor', populate: { path: 'user', select: 'firstName lastName email phone avatar' } },
    ]);

    res.status(201).json({ success: true, data: populated });
  } catch (err) {
    next(err);
  }
};

// ─── Get Patient Appointments ─────────────────────────────────
exports.getMyAppointments = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 10, upcoming } = req.query;
    const query = { patient: req.user._id };
    if (status) query.status = status;
    if (upcoming === 'true') {
      query.appointmentDate = { $gte: new Date() };
      query.status = { $in: ['pending', 'confirmed'] };
    }

    const total = await Appointment.countDocuments(query);
    const appointments = await Appointment.find(query)
      .populate('doctor', 'specialization consultationFee rating')
      .populate({ path: 'doctor', populate: { path: 'user', select: 'firstName lastName avatar' } })
      .sort({ appointmentDate: upcoming === 'true' ? 1 : -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    res.status(200).json({
      success: true,
      data: appointments,
      pagination: { total, page: Number(page), pages: Math.ceil(total / limit) },
    });
  } catch (err) {
    next(err);
  }
};

// ─── Get Doctor Appointments ──────────────────────────────────
exports.getDoctorAppointments = async (req, res, next) => {
  try {
    const doctor = await Doctor.findOne({ user: req.user._id });
    if (!doctor) return next(new AppError('Doctor profile not found.', 404));

    const { status, date, page = 1, limit = 20 } = req.query;
    const query = { doctor: doctor._id };
    if (status) query.status = status;
    if (date) {
      const d = new Date(date);
      query.appointmentDate = {
        $gte: new Date(d.setHours(0, 0, 0, 0)),
        $lte: new Date(d.setHours(23, 59, 59, 999)),
      };
    }

    const total = await Appointment.countDocuments(query);
    const appointments = await Appointment.find(query)
      .populate('patient', 'firstName lastName email phone avatar dateOfBirth gender bloodGroup')
      .sort({ appointmentDate: 1, startTime: 1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    res.status(200).json({
      success: true,
      data: appointments,
      pagination: { total, page: Number(page), pages: Math.ceil(total / limit) },
    });
  } catch (err) {
    next(err);
  }
};

// ─── Update Appointment Status ────────────────────────────────
exports.updateStatus = async (req, res, next) => {
  try {
    const { status, reason } = req.body;
    const appointment = await Appointment.findById(req.params.id)
      .populate('patient', 'firstName lastName email phone')
      .populate({ path: 'doctor', populate: { path: 'user', select: 'firstName lastName' } });

    if (!appointment) return next(new AppError('Appointment not found.', 404));

    // Authorization check
    const doctor = await Doctor.findOne({ user: req.user._id });
    const isDoctor = doctor && appointment.doctor._id.equals(doctor._id);
    const isPatient = appointment.patient._id.equals(req.user._id);
    const isAdmin = req.user.role === 'admin';

    if (!isDoctor && !isPatient && !isAdmin) {
      return next(new AppError('Not authorized to update this appointment.', 403));
    }

    appointment.status = status;
    if (status === 'cancelled') {
      appointment.cancelledBy = req.user._id;
      appointment.cancellationReason = reason;
      appointment.cancelledAt = new Date();
    }

    // Generate video token when confirmed
    if (status === 'confirmed' && appointment.type === 'video') {
      appointment.videoRoomId = uuidv4();
    }

    await appointment.save();

    // Notify relevant party
    const targetUser = isDoctor ? appointment.patient._id : appointment.doctor.user._id;
    await createNotification(
      targetUser,
      `appointment_${status}`,
      `Appointment ${status.charAt(0).toUpperCase() + status.slice(1)}`,
      `Your appointment on ${appointment.appointmentDate.toLocaleDateString()} has been ${status}.`,
      { appointmentId: appointment._id }
    );

    res.status(200).json({ success: true, data: appointment });
  } catch (err) {
    next(err);
  }
};

// ─── Reschedule Appointment ───────────────────────────────────
exports.reschedule = async (req, res, next) => {
  try {
    const { newDate, newStartTime } = req.body;
    const original = await Appointment.findById(req.params.id);
    if (!original) return next(new AppError('Appointment not found.', 404));
    if (!['pending', 'confirmed'].includes(original.status)) {
      return next(new AppError('Only pending or confirmed appointments can be rescheduled.', 400));
    }

    // Check new slot
    const conflict = await Appointment.findOne({
      doctor: original.doctor,
      appointmentDate: new Date(newDate),
      startTime: newStartTime,
      status: { $in: ['pending', 'confirmed'] },
      _id: { $ne: original._id },
    });
    if (conflict) return next(new AppError('New time slot is not available.', 400));

    original.status = 'rescheduled';
    await original.save();

    const [h, m] = newStartTime.split(':').map(Number);
    const endDate = new Date(0, 0, 0, h, m + 30);
    const endTime = `${String(endDate.getHours()).padStart(2,'0')}:${String(endDate.getMinutes()).padStart(2,'0')}`;

    const newAppt = await Appointment.create({
      ...original.toObject(),
      _id: undefined,
      appointmentId: undefined,
      appointmentDate: new Date(newDate),
      startTime: newStartTime,
      endTime,
      status: 'pending',
      rescheduledFrom: original._id,
      rescheduledAt: new Date(),
    });

    res.status(200).json({ success: true, data: newAppt });
  } catch (err) {
    next(err);
  }
};

// ─── Get Single Appointment ───────────────────────────────────
exports.getAppointment = async (req, res, next) => {
  try {
    const appointment = await Appointment.findById(req.params.id)
      .populate('patient', 'firstName lastName email phone avatar dateOfBirth gender bloodGroup allergies')
      .populate('prescription')
      .populate('payment')
      .populate({ path: 'doctor', populate: { path: 'user', select: 'firstName lastName email phone avatar' } });

    if (!appointment) return next(new AppError('Appointment not found.', 404));

    res.status(200).json({ success: true, data: appointment });
  } catch (err) {
    next(err);
  }
};

// ─── Get Available Slots ──────────────────────────────────────
exports.getAvailableSlots = async (req, res, next) => {
  try {
    const { doctorId, date } = req.query;
    const doctor = await Doctor.findById(doctorId);
    if (!doctor) return next(new AppError('Doctor not found.', 404));

    const dayName = new Date(date).toLocaleDateString('en-US', { weekday: 'long' }).toLowerCase();
    const daySchedule = doctor.availability.find(a => a.day === dayName && a.isActive);

    if (!daySchedule) {
      return res.status(200).json({ success: true, data: [], message: 'Doctor not available on this day.' });
    }

    // Generate all slots
    const slots = [];
    const [startH, startM] = daySchedule.startTime.split(':').map(Number);
    const [endH, endM] = daySchedule.endTime.split(':').map(Number);
    const duration = daySchedule.slotDuration || 30;

    let current = startH * 60 + startM;
    const end = endH * 60 + endM;

    while (current + duration <= end) {
      const h = Math.floor(current / 60);
      const m = current % 60;
      slots.push(`${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}`);
      current += duration;
    }

    // Get booked slots for this date
    const bookedAppts = await Appointment.find({
      doctor: doctorId,
      appointmentDate: new Date(date),
      status: { $in: ['pending', 'confirmed'] },
    }).select('startTime');

    const bookedTimes = new Set(bookedAppts.map(a => a.startTime));
    const available = slots.map(s => ({ time: s, available: !bookedTimes.has(s) }));

    res.status(200).json({ success: true, data: available });
  } catch (err) {
    next(err);
  }
};
