const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { generateVideoToken } = require('../services/video.service');

router.post('/token', protect, async (req, res, next) => {
  try {
    const { roomId } = req.body;
    const token = await generateVideoToken(roomId, req.user._id.toString());
    res.json({ success: true, data: { token, roomId } });
  } catch (err) { next(err); }
});

module.exports = router;