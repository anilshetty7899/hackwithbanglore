const express = require('express');
const router = express.Router();

const { sendMessage } = require('../controller/chatController');

// Chat endpoint
router.post('/message', sendMessage);

module.exports = router;