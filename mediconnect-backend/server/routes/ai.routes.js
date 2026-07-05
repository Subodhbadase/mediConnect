const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/ai.controller');
const { protect } = require('../middleware/auth');

router.post('/chat',            protect, ctrl.chat);
router.post('/symptoms',        protect, ctrl.analyzeSymptoms);
router.get('/history',          protect, ctrl.getChatHistory);
router.get('/session/:sessionId', protect, ctrl.getSession);
router.delete('/session/:sessionId', protect, ctrl.deleteSession);

module.exports = router;
