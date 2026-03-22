const express = require('express');
const router = express.Router();

// Mock memory storage for demo
const memories = [];

router.post('/mistake', (req, res) => {
    const { userId, mistake } = req.body;
    memories.push({ userId, type: 'mistake', data: mistake, timestamp: new Date() });
    console.log(`[Hindsight] Stored mistake for ${userId}: ${mistake.mistakeType}`);
    res.json({ success: true });
});

router.get('/patterns/:userId', (req, res) => {
    // In a real app, this would query Hindsight memory
    res.json([
        { id: 'p-1', name: 'Off-by-one in Binary Search', frequency: 4, severity: 'high', relatedProblems: ['3', '15'], trend: [2, 1, 4, 1] },
        { id: 'p-2', name: 'Missing Edge Case: Empty Input', frequency: 3, severity: 'medium', relatedProblems: ['1', '8'], trend: [1, 2, 0, 3] },
        { id: 'p-3', name: 'Slow String Concatenation (Python)', frequency: 2, severity: 'low', relatedProblems: ['20'], trend: [0, 0, 1, 1] }
    ]);
});

router.get('/insights/:userId', (req, res) => {
    res.json([
        { id: 'i-1', title: 'Binary Search Mastery Needed', description: 'You\'ve failed 4 binary search problems this week. Focus on boundary conditions.', severity: 'high', actionLabel: 'Practice Now', actionLink: '/problems/3' },
        { id: 'i-2', title: 'Sliding Window Improving', description: 'Your sliding window accuracy improved 20% this month. Keep practicing!', severity: 'medium', actionLabel: 'Next Challenge', actionLink: '/problems/17' },
        { id: 'i-3', title: 'Try C++ More', description: 'You haven\'t used C++ in 2 weeks. Maintaining proficiency requires regular practice.', severity: 'low', actionLabel: 'C++ Problem', actionLink: '/problems/14' },
    ]);
});

module.exports = router;
