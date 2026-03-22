const Submission = require('../../model/submission.model');
const Problem = require('../../model/problem.model');

// 🔹 1. USER STATS
exports.getUserStats = async (req, res) => {
    try {
        if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
        const userId = req.user._id;

        const [total, accepted, solvedProblems] = await Promise.all([
            Submission.countDocuments({ user_id: userId }),
            Submission.countDocuments({ user_id: userId, status: 'accepted' }),
            Submission.distinct('problem_id', {
                user_id: userId,
                status: 'accepted',
            }),
        ]);

        // 🔥 Streak calculation
        const days = await Submission.aggregate([
            { $match: { user_id: userId, status: 'accepted' } },
            {
                $group: {
                    _id: {
                        $dateToString: { format: "%Y-%m-%d", date: "$createdAt" }
                    }
                }
            },
            { $sort: { _id: -1 } }
        ]);

        let streak = 0;
        let prev = null;

        for (let d of days) {
            const curr = new Date(d._id);
            if (!prev) streak = 1;
            else {
                const diff = (prev - curr) / (1000 * 60 * 60 * 24);
                if (diff === 1) streak++;
                else break;
            }
            prev = curr;
        }

        res.json({
            problemsSolved: solvedProblems.length,
            accuracy: total ? Math.round((accepted / total) * 100) : 0,
            streak,
        });

    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};




// 🔹 2. INSIGHT BANNER
exports.getInsightBanner = async (req, res) => {
    try {
        if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
        const userId = req.user._id;

        const result = await Submission.aggregate([
            { $match: { user_id: userId, status: { $ne: 'accepted' } } },
            {
                $lookup: {
                    from: 'problems',
                    localField: 'problem_id',
                    foreignField: '_id',
                    as: 'problem',
                },
            },
            { $unwind: '$problem' },
            {
                $group: {
                    _id: '$problem.topic',
                    count: { $sum: 1 },
                },
            },
            { $sort: { count: -1 } },
            { $limit: 1 },
        ]);

        const topic = result[0]?._id || 'general';

        res.json({
            message: `You struggle most with ${topic}`,
            topic,
        });

    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};




// 🔹 4. RECENT ACTIVITIES
exports.getUserActivities = async (req, res) => {
    try {
        if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
        const userId = req.user._id;

        const activities = await Submission.find({ user_id: userId })
            .populate('problem_id', 'title')
            .sort({ createdAt: -1 })
            .limit(10);

        res.json(
            activities.map(a => ({
                problem: a.problem_id?.title,
                verdict: a.status,
                language: a.language,
                date: a.createdAt,
            }))
        );

    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};


// 🔹 5. LANGUAGE PROFICIENCY
exports.getUserProficiency = async (req, res) => {
    try {
        if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
        const userId = req.user._id;

        const data = await Submission.aggregate([
            { $match: { user_id: userId, status: 'accepted' } },
            {
                $group: {
                    _id: '$language',
                    count: { $sum: 1 },
                },
            },
        ]);

        res.json(
            data.map(d => ({
                language: d._id,
                solved: d.count,
            }))
        );

    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};


// 🔹 6. STREAK ACTIVITY (Heatmap — last 35 days)
exports.getUserStreakActivity = async (req, res) => {
    try {
        if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
        const userId = req.user._id;

        const now = new Date();
        const since = new Date();
        since.setDate(now.getDate() - 35);

        // Aggregate accepted submissions grouped by date
        const agg = await Submission.aggregate([
            {
                $match: {
                    user_id: userId,
                    status: 'accepted',
                    createdAt: { $gte: since },
                },
            },
            {
                $group: {
                    _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
                    solved: { $sum: 1 },
                },
            },
        ]);

        // Build lookup map
        const byDate = {};
        for (const entry of agg) {
            byDate[entry._id] = entry.solved;
        }

        // Build full 35-day history
        const history = [];
        for (let i = 35; i >= 0; i--) {
            const d = new Date();
            d.setDate(now.getDate() - i);
            const dateStr = d.toISOString().split('T')[0];
            history.push({
                date: dateStr,
                solved: byDate[dateStr] || 0,
                frozen: false,
            });
        }

        res.json(history);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};