const express = require('express');
const router = express.Router();

const {
    createSubmission,
    judgeSubmission,
    getUserSubmissions,
    getProblemSubmissions,
    getUserProgress,
} = require('../controller/submissionController');

// Full judge (run code against test cases)
router.post('/judge', judgeSubmission);

// Create submission (manual record save)
router.post('/', createSubmission);

// All submissions of user
router.get('/user/:user_id', getUserSubmissions);

// Submissions for specific problem
router.get('/problem', getProblemSubmissions);

// User progress
router.get('/progress/:user_id', getUserProgress);

module.exports = router;