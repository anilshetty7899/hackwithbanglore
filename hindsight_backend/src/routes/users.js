const express = require('express');
const router = express.Router();
const { findById, updateUser, safeUser } = require('../data/users');
const { PROBLEMS } = require('../data/problems');
const { submissions } = require('./submissions');

// GET /users/:id
router.get('/:id', (req, res) => {
    console.log(`[GET] /users/${req.params.id}`);
    const user = findById(req.params.id);
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json(safeUser(user));
});

// PATCH /users/:id — update profile fields (xp, streak, language proficiency, level)
router.patch('/:id', (req, res) => {
    const allowed = ['xp', 'streak', 'level', 'languages', 'solvedCount', 'totalAttempts'];
    const updates = {};
    for (const key of allowed) {
        if (req.body[key] !== undefined) updates[key] = req.body[key];
    }
    const user = updateUser(req.params.id, updates);
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json(user);
});

// GET /users/:id/stats — dashboard summary
router.get('/:id/stats', (req, res) => {
    console.log(`[GET] /users/${req.params.id}/stats`);
    const user = findById(req.params.id);
    if (!user) return res.status(404).json({ error: 'User not found' });

    res.json({
        id: user.id,
        problemsSolved: user.solvedCount || 0,
        accuracy: user.totalAttempts > 0
            ? Math.round(((user.solvedCount || 0) / user.totalAttempts) * 100)
            : 0,
        streak: user.streak || 0,
        xp: user.xp || 0
    });
});

// GET /users/:id/proficiency — language breakdown
router.get('/:id/proficiency', (req, res) => {
    const user = findById(req.params.id);
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json(user.languages || []);
});

// GET /users/:id/activity — latest submissions
router.get('/:id/activity', (req, res) => {
    const user_id = req.params.id;
    const userSubmissions = submissions
        .filter(s => s.userId === user_id)
        .reverse()
        .slice(0, 5)
        .map(s => ({
            id: s.id,
            problem: s.problemTitle,
            verdict: s.verdict,
            language: s.language,
            timestamp: s.timestamp
        }));
    res.json(userSubmissions);
});

// GET /users/:id/streak-activity — for heatmap
router.get('/:id/streak-activity', (req, res) => {
    const user_id = req.params.id;
    // For heatmap, we normally aggregate by date.
    // For this demo, let's return some realistic recent history.
    const now = new Date();
    const history = [];
    for (let i = 35; i >= 0; i--) {
        const d = new Date();
        d.setDate(now.getDate() - i);
        const dateStr = d.toISOString().split('T')[0];

        // Find if user solved anything this day
        const daySubmissions = submissions.filter(s =>
            s.userId === user_id &&
            s.timestamp.startsWith(dateStr) &&
            s.verdict === 'Accepted'
        );

        history.push({
            date: dateStr,
            solved: daySubmissions.length,
            frozen: false
        });
    }
    res.json(history);
});

// GET /users/:id/recommendations — AI Picks
router.get('/:id/recommendations', (req, res) => {
    // Return high priority problems. In a real app, this would use user-specific logic.
    const recommendations = PROBLEMS
        .filter(p => p.aiPriority === 'High')
        .slice(0, 3)
        .map(p => ({
            id: p.id,
            slug: p.id,
            title: p.title,
            difficulty: p.difficulty,
            aiPriority: p.aiPriority,
            aiReason: p.aiReason || 'Recommended for you based on current level'
        }));
    res.json(recommendations);
});

// GET /users/:id/insights — Hindsight Memory
router.get('/:id/insights', (req, res) => {
    const user = findById(req.params.id);
    if (!user) return res.status(404).json({ error: 'User not found' });

    // Simple logic: if user.streak is low, warn them. If XP is high, praise them.
    let message = "Keep coding to build your Hindsight Memory! Your AI mentor is watching your progress.";
    if (user.streak > 7) {
        message = `🔥 Amazing! ${user.streak}-day streak. Your consistency is legendary.`;
    } else if (user.xp > 2000) {
        message = `🧠 You've earned ${user.xp} XP. You're starting to master complex patterns. Check out the Skill Tree!`;
    }

    res.json({
        message,
        type: 'memory_update'
    });
});

module.exports = router;
