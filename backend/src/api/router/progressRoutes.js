const express = require('express');
const router = express.Router();
const controller = require('../controller/progressController');

// No auth middleware here (relies on global attachUser)

router.get('/user/progress/overview', controller.getProgressOverview);
router.get('/insights/mistake-patterns', controller.getMistakePatterns);
router.get('/user/proficiency/chart', controller.getProficiencyChart);

module.exports = router;