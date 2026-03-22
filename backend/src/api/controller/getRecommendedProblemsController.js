const Submission = require('../../model/submission.model');
const Problem = require('../../model/problem.model');
const { jsonCompletion } = require('../../service/llm');

exports.getRecommendedProblems = async (req, res) => {
    try {
        const userId = req.user?._id;
        if (!userId) {
            return res.status(401).json({ message: 'Unauthorized' });
        }

        const insights = await Submission.aggregate([
            { $match: { user_id: userId } },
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
            {
                $project: {
                    topic: '$_id',
                    weaknessScore: { $divide: ['$wrong', '$total'] },
                },
            },
            { $sort: { weaknessScore: -1 } },
            { $limit: 3 },
        ]);

        const topic = insights[0]?.topic || 'arrays';
        const difficulty = 'medium';

        const solved = await Submission.distinct('problem_id', {
            user_id: userId,
            status: 'accepted',
        });

        const problems = await Problem.find({
            topic,
            difficulty,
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
                aiReason: `Practice more ${topic}`,
            }))
        );

    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

