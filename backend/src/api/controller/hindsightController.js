const { jsonCompletion } = require('../../service/llm');
const Submission = require('../../model/submission.model');
const { MISTAKE_PATTERN_PROMPT } = require('../../constant/prompts');

// In-memory mistake store (expandable to MongoDB later)
const mistakeMemory = {};

// ─────────────────────────────────────────────────────────────────────────────
//  POST /hindsight/mistake
//  Store a mistake for a user during a problem session
// ─────────────────────────────────────────────────────────────────────────────
exports.storeMistake = (req, res) => {
    const { userId, mistake } = req.body;
    if (!userId || !mistake) {
        return res.status(400).json({ error: 'userId and mistake are required' });
    }

    if (!mistakeMemory[userId]) mistakeMemory[userId] = [];
    mistakeMemory[userId].push({
        ...mistake,
        timestamp: new Date(),
    });

    console.log(`[Hindsight] Stored mistake for ${userId}: ${mistake.mistakeType || mistake}`);
    return res.json({ success: true });
};

// ─────────────────────────────────────────────────────────────────────────────
//  GET /hindsight/patterns/:userId
//  Analyse mistake patterns for a user (from MongoDB submissions + in-memory)
// ─────────────────────────────────────────────────────────────────────────────
exports.getMistakePatterns = async (req, res) => {
    try {
        const { userId } = req.params;

        // Pull mistakes from MongoDB submissions
        const subs = await Submission.find({ user_id: userId, mistakes: { $exists: true, $not: { $size: 0 } } })
            .select('mistakes')
            .limit(50)
            .lean();

        const dbMistakes = subs.flatMap(s => s.mistakes || []);
        const memMistakes = (mistakeMemory[userId] || []).map(m =>
            typeof m === 'string' ? m : (m.mistakeType || JSON.stringify(m))
        );

        const allMistakes = [...dbMistakes, ...memMistakes];

        if (allMistakes.length === 0) {
            return res.json([]);
        }

        // Use LLM to identify patterns if we have enough mistakes
        if (allMistakes.length >= 2) {
            const prompt = MISTAKE_PATTERN_PROMPT(allMistakes);
            const raw = await jsonCompletion(
                'You are a coding coach analysing student mistake patterns. Always respond with valid JSON only.',
                prompt
            );
            try {
                const clean = raw.trim().replace(/```json|```/g, '').trim();
                const data = JSON.parse(clean);
                if (data.patterns) return res.json(data.patterns);
            } catch {
                // Fall through to static patterns
            }
        }

        // Fallback: group by mistake text frequency
        const freq = {};
        for (const m of allMistakes) {
            freq[m] = (freq[m] || 0) + 1;
        }
        const patterns = Object.entries(freq)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 5)
            .map(([name, count]) => ({
                name,
                frequency: count,
                severity: count >= 4 ? 'high' : count >= 2 ? 'medium' : 'low',
            }));

        return res.json(patterns);
    } catch (err) {
        return res.status(500).json({ error: err.message });
    }
};

// ─────────────────────────────────────────────────────────────────────────────
//  GET /hindsight/insights/:userId
//  AI-generated personalised insight based on submission history
// ─────────────────────────────────────────────────────────────────────────────
exports.getInsights = async (req, res) => {
    try {
        const { userId } = req.params;

        const [total, accepted] = await Promise.all([
            Submission.countDocuments({ user_id: userId }),
            Submission.countDocuments({ user_id: userId, status: 'accepted' }),
        ]);

        const streak = total; // simplified — real streak is in userStats
        const accuracy = total > 0 ? Math.round((accepted / total) * 100) : 0;

        // Generate insight based on stats
        let message;
        let type = 'memory_update';

        if (total === 0) {
            message = 'Start solving problems to build your Hindsight Memory! Your AI mentor is watching.';
        } else if (accuracy >= 80) {
            message = `🔥 You have a ${accuracy}% accuracy rate. Outstanding work — your consistency is building mastery!`;
            type = 'positive';
        } else if (accuracy >= 50) {
            message = `📈 ${accuracy}% accuracy — you're improving. Focus on the topics you miss most.`;
            type = 'encouragement';
        } else {
            message = `💡 ${accuracy}% accuracy. Don't give up — every wrong answer is a lesson. Use hints wisely and review mistakes.`;
            type = 'guidance';
        }

        return res.json({ message, type, accuracy, total, accepted });
    } catch (err) {
        return res.status(500).json({ error: err.message });
    }
};
