const logger = require('../utils/logger');

const smsService = {
  sendSMS: async (phone, message) => {
    // Only run if Twilio credentials are set
    if (!process.env.TWILIO_ACCOUNT_SID || !process.env.TWILIO_AUTH_TOKEN) {
      logger.info(`SMS skipped (no Twilio config): ${message}`);
      return;
    }
    try {
      const twilio = require('twilio');
      const client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
      await client.messages.create({
        body: message,
        from: process.env.TWILIO_PHONE_NUMBER,
        to: phone,
      });
      logger.info(`SMS sent to ${phone}`);
    } catch (err) {
      logger.error(`SMS failed: ${err.message}`);
    }
  },

  sendAppointmentReminder: async (phone, doctorName, date, time) => {
    const message = `MediConnect Reminder: Your appointment with Dr. ${doctorName} is on ${date} at ${time}.`;
    await smsService.sendSMS(phone, message);
  },
};

module.exports = smsService;