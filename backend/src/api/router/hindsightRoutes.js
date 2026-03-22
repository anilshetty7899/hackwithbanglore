const express = require('express');
const router = express.Router();
const {
    storeMistake,
    getMistakePatterns,
    getInsights,
} = require('../controller/hindsightController');

// POST /api/v1/hindsight/mistake — record a mistake during a session
router.post('/mistake', storeMistake);

// GET /api/v1/hindsight/patterns/:userId — AI-analysed mistake patterns
router.get('/patterns/:userId', getMistakePatterns);

// GET /api/v1/hindsight/insights/:userId — personalised coaching insight
router.get('/insights/:userId', getInsights);

module.exports = router;
