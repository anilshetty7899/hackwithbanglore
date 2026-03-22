const express = require('express');
const router = express.Router();

const {
    startSession,
    endSession,
    getSessionStatus,
} = require('../controller/sessionController');

// Start session
router.post('/start', startSession);

// End session
router.post('/end', endSession);

// Get session status
router.get('/status/:user_id', getSessionStatus);

module.exports = router;