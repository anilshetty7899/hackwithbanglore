const mongoose = require('mongoose');
const Submission = require('../../model/submission.model');
const Problem = require('../../model/problem.model');
const HintUsage = require('../../model/hintUsage.model');

exports.getRecommendedProblems = async (req, res) => {
    try {
        const userId = req.user?._id;
        if (!userId) {
            return res.status(401).json({ message: 'Unauthorized' });
        }

        const userObjectId = new mongoose.Types.ObjectId(userId);

        const [submissionInsights, hintInsights] = await Promise.all([
            Submission.aggregate([
                { $match: { user_id: userObjectId } },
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
                        wrong: {
                            $sum: {
                                $cond: [{ $ne: ['$status', 'accepted'] }, 1, 0],
                            },
                        },
                        total: { $sum: 1 },
                    },
                },
            ]),
            HintUsage.aggregate([
                { $match: { user_id: userObjectId } },
                {
                    $group: {
                        _id: '$topic',
                        hints: { $sum: 1 },
                    },
                },
            ]),
        ]);

        // 🔥 Combine insights into a weighted weakness score
        const stats = {};

        submissionInsights.forEach(i => {
            const topic = i._id;
            stats[topic] = (stats[topic] || 0) + (i.wrong / (i.total || 1)) * 5;
        });

        hintInsights.forEach(i => {
            const topic = i._id;
            stats[topic] = (stats[topic] || 0) + (i.hints * 1.5);
        });

        const sortedTopics = Object.entries(stats).sort((a, b) => b[1] - a[1]);
        const bestTopic = sortedTopics[0]?.[0] || 'arrays';
        const rawScore = sortedTopics[0]?.[1] || 0;

        const aiReason = rawScore > 5
            ? `Based on your recent struggles in ${bestTopic}`
            : rawScore > 0
                ? `Strengthen your foundations in ${bestTopic}`
                : `Ready to explore ${bestTopic}?`;

        const solved = await Submission.distinct('problem_id', {
            user_id: userId,
            status: 'accepted',
        });

        const problems = await Problem.find({
            topic: bestTopic,
            difficulty: 'medium',
            _id: { $nin: solved },
        })
            .limit(3)
            .select("title difficulty topic slug");

        res.json(
            problems.map((p) => ({
                id: p._id,
                title: p.title,
                difficulty: p.difficulty,
                topic: p.topic,
                slug: p.slug,
                aiReason: aiReason,
            }))
        );

    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};
