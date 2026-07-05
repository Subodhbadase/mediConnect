const { v4: uuidv4 } = require('uuid');
const logger = require('../utils/logger');

const generateVideoToken = async (roomId, userId) => {
  // If Agora credentials exist, generate a proper token
  if (process.env.AGORA_APP_ID && process.env.AGORA_APP_CERTIFICATE) {
    try {
      const { RtcTokenBuilder, RtcRole } = require('agora-token');
      const expireTime = 3600; // 1 hour
      const currentTime = Math.floor(Date.now() / 1000);
      const privilegeExpireTime = currentTime + expireTime;

      const token = RtcTokenBuilder.buildTokenWithUid(
        process.env.AGORA_APP_ID,
        process.env.AGORA_APP_CERTIFICATE,
        roomId,
        userId,
        RtcRole.PUBLISHER,
        privilegeExpireTime
      );
      return token;
    } catch (err) {
      logger.error(`Agora token error: ${err.message}`);
    }
  }

  // Fallback: return a simple UUID token (used with WebRTC directly)
  return uuidv4();
};

module.exports = { generateVideoToken };