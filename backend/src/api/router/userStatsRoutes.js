const express = require('express');
const router = express.Router();
const controller = require('../controller/userStatsController');
const { getRecommendedProblems } = require("../controller/getRecommendedProblemsController")
const auth = require('../../util/authMiddleware');

// 🔐 Protected routes
router.get('/user/stats', auth, controller.getUserStats);
router.get('/insights/banner', auth, controller.getInsightBanner);
router.get('/user/activities', auth, controller.getUserActivities);
router.get('/user/proficiency', auth, controller.getUserProficiency);
router.get('/streak-activity', auth, controller.getUserStreakActivity);   // 🔥 heatmap
router.get('/problems/recommended', getRecommendedProblems);

module.exports = router;