const sendEmail = require('../utils/sendEmail');

const emailService = {
  sendVerificationEmail: async (user, token) => {
    const url = `${process.env.CLIENT_URL}/verify-email/${token}`;
    await sendEmail({
      to: user.email,
      subject: 'Verify your MediConnect email',
      html: `
        <div style="font-family:sans-serif;max-width:500px;margin:auto;padding:24px">
          <h2 style="color:#0d9488">MediConnect</h2>
          <p>Hi ${user.firstName},</p>
          <p>Please verify your email by clicking the button below:</p>
          <a href="${url}" style="display:inline-block;padding:12px 24px;background:#14b8a6;color:white;border-radius:8px;text-decoration:none;margin:16px 0">
            Verify Email
          </a>
          <p style="color:#94a3b8;font-size:12px">Link expires in 24 hours. If you didn't register, ignore this email.</p>
        </div>
      `,
    });
  },

  sendPasswordResetEmail: async (user, token) => {
    const url = `${process.env.CLIENT_URL}/reset-password/${token}`;
    await sendEmail({
      to: user.email,
      subject: 'Reset your MediConnect password',
      html: `
        <div style="font-family:sans-serif;max-width:500px;margin:auto;padding:24px">
          <h2 style="color:#0d9488">MediConnect</h2>
          <p>Hi ${user.firstName},</p>
          <p>Click the button below to reset your password. Link expires in 15 minutes.</p>
          <a href="${url}" style="display:inline-block;padding:12px 24px;background:#14b8a6;color:white;border-radius:8px;text-decoration:none;margin:16px 0">
            Reset Password
          </a>
          <p style="color:#94a3b8;font-size:12px">If you didn't request this, ignore this email.</p>
        </div>
      `,
    });
  },

  sendPasswordChangedEmail: async (user) => {
    await sendEmail({
      to: user.email,
      subject: 'Your MediConnect password was changed',
      html: `
        <div style="font-family:sans-serif;max-width:500px;margin:auto;padding:24px">
          <h2 style="color:#0d9488">MediConnect</h2>
          <p>Hi ${user.firstName}, your password was successfully changed.</p>
          <p>If you did not do this, please contact support immediately.</p>
        </div>
      `,
    });
  },

  sendAppointmentConfirmation: async (patient, doctor, appointment) => {
    await sendEmail({
      to: patient.email,
      subject: 'Appointment Booked — MediConnect',
      html: `
        <div style="font-family:sans-serif;max-width:500px;margin:auto;padding:24px">
          <h2 style="color:#0d9488">Appointment Confirmed</h2>
          <p>Hi ${patient.firstName},</p>
          <p>Your appointment has been booked successfully.</p>
          <div style="background:#f0fdfa;padding:16px;border-radius:8px;margin:16px 0">
            <p><strong>Doctor:</strong> Dr. ${doctor.user?.firstName} ${doctor.user?.lastName}</p>
            <p><strong>Date:</strong> ${new Date(appointment.appointmentDate).toLocaleDateString()}</p>
            <p><strong>Time:</strong> ${appointment.startTime}</p>
            <p><strong>Type:</strong> ${appointment.type}</p>
            <p><strong>ID:</strong> ${appointment.appointmentId}</p>
          </div>
          <a href="${process.env.CLIENT_URL}/patient/appointments" 
             style="display:inline-block;padding:12px 24px;background:#14b8a6;color:white;border-radius:8px;text-decoration:none">
            View Appointment
          </a>
        </div>
      `,
    });
  },
};

module.exports = emailService;