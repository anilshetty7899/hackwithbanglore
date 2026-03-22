const Submission = require('../../model/submission.model');


// 🔹 1. OVERVIEW (Hints + Accuracy)
exports.getProgressOverview = async (req, res) => {
    try {
        if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
        const userId = req.user._id;

        const data = await Submission.aggregate([
            { $match: { user_id: userId } },
            {
                $group: {
                    _id: null,
                    total: { $sum: 1 },
                    accepted: {
                        $sum: {
                            $cond: [{ $eq: ['$status', 'accepted'] }, 1, 0],
                        },
                    },
                    hints_used: {
                        $sum: {
                            $cond: [{ $gt: [{ $size: { $ifNull: ['$mistakes', []] } }, 0] }, 1, 0],
                        },
                    },
                },
            },
        ]);

        const stats = data[0] || {};

        res.json({
            hintsUsed: stats.hints_used || 0,
            hintsEarned: stats.accepted || 0, // 🔥 adjust if you track separately
            accuracy: stats.total
                ? Math.round((stats.accepted / stats.total) * 100)
                : 0,
        });

    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};



// 🔹 2. MISTAKE PATTERNS
exports.getMistakePatterns = async (req, res) => {
    try {
        if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
        const userId = req.user._id;

        const patterns = await Submission.aggregate([
            { $match: { user_id: userId } },
            { $unwind: '$mistakes' },
            {
                $group: {
                    _id: '$mistakes',
                    count: { $sum: 1 },
                },
            },
            { $sort: { count: -1 } },
            { $limit: 5 },
        ]);

        res.json(
            patterns.map(p => ({
                pattern: p._id,
                count: p.count,
                label: `${p._id} - ${p.count}x`,
            }))
        );

    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};



// 🔹 3. PROFICIENCY CHART (Radar)
exports.getProficiencyChart = async (req, res) => {
    try {
        if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
        const userId = req.user._id;

        const data = await Submission.aggregate([
            { $match: { user_id: userId, status: 'accepted' } },
            {
                $group: {
                    _id: '$language',
                    solved: { $sum: 1 },
                },
            },
        ]);

        res.json(
            data.map(d => ({
                language: d._id,
                value: d.solved,
            }))
        );

    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};