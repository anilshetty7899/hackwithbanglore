const express = require('express');
const router = express.Router();

const { runCode } = require('../controller/codeExecutionController');

// Execute code
router.post('/run', runCode);

module.exports = router;