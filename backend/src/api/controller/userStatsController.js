const mongoose = require('mongoose');
const Submission = require('../../model/submission.model');
const Problem = require('../../model/problem.model');
const HintUsage = require('../../model/hintUsage.model');

// 🔹 1. USER STATS
exports.getUserStats = async (req, res) => {
    try {
        if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
        const userId = new mongoose.Types.ObjectId(req.user._id);

        const [total, accepted, solvedProblems, hintData] = await Promise.all([
            Submission.countDocuments({ user_id: userId }),
            Submission.countDocuments({ user_id: userId, status: 'accepted' }),
            Submission.distinct('problem_id', {
                user_id: userId,
                status: 'accepted',
            }),
            HintUsage.aggregate([
                { $match: { user_id: userId } },
                {
                    $group: {
                        _id: null,
                        total_requested: { $sum: 1 },
                        total_unlocked: {
                            $sum: {
                                $cond: [{ $eq: ['$status', 'unlocked'] }, 1, 0],
                            },
                        },
                    },
                },
            ]),
        ]);

        const hintStats = hintData[0] || {};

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
            hintsUsed: hintStats.total_requested || 0,
            hintsEarned: hintStats.total_unlocked || 0,
        });

    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// 🔹 2. INSIGHT BANNER
exports.getInsightBanner = async (req, res) => {
    try {
        const userId = new mongoose.Types.ObjectId(req.user._id);

        // 🔥 Get failed submission topics
        const failedSubmissions = await Submission.aggregate([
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
        ]);

        // 🔥 Get high hint usage topics
        const hintedTopics = await HintUsage.aggregate([
            { $match: { user_id: userId } },
            {
                $group: {
                    _id: '$topic',
                    count: { $sum: 1 },
                },
            },
        ]);

        // Combine scores
        const combined = {};
        for (let t of failedSubmissions) combined[t._id] = (combined[t._id] || 0) + t.count;
        for (let t of hintedTopics) combined[t._id] = (combined[t._id] || 0) + t.count * 2; // Hints weighted more

        const bestStruggle = Object.entries(combined).sort((a, b) => b[1] - a[1])[0];
        const topic = bestStruggle ? bestStruggle[0] : 'general';

        res.json({
            message: bestStruggle
                ? `You're focusing hard on ${topic}. Keep practicing to master it!`
                : "You haven't struggled much yet. Ready for a harder challenge?",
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