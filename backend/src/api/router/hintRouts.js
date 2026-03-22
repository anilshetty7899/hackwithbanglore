const express = require('express');
const router = express.Router();

const {
    requestHint,
    answerHintGate,
    hintGate,
    generateHint,
    markHintEarned,
} = require('../controller/hintController');

// 🔥 AI Earn Gate (hindsight_backend style)
router.post('/request', requestHint);     // Opens gate, sends 2 concept questions
router.post('/answer', answerHintGate);   // Grades answer, delivers hint on pass

// Legacy endpoints (kept for session-based usage)
router.post('/gate', hintGate);
router.post('/generate', generateHint);
router.post('/earned', markHintEarned);

module.exports = router;