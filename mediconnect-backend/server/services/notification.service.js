const { Notification } = require('../models/index');
const logger = require('../utils/logger');

const createNotification = async (userId, type, title, message, data = {}) => {
  try {
    const notification = await Notification.create({
      user: userId,
      type,
      title,
      message,
      data,
    });

    // Try to emit via socket if available
    try {
      const { getIO } = require('../config/socket');
      const io = getIO();
      io.to(`user:${userId}`).emit('notification', notification);
    } catch {}

    return notification;
  } catch (err) {
    logger.error(`Notification error: ${err.message}`);
  }
};

const notifyUser = async (userId, notification) => {
  try {
    const { getIO } = require('../config/socket');
    const io = getIO();
    io.to(`user:${userId}`).emit('notification', notification);
  } catch {}
};

module.exports = { createNotification, notifyUser };