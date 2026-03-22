const { readMemory, writeMemory } = require('../../service/memory');

// In-memory session store (can be moved to Redis later)
const activeSessions = {};

// Start Session
const startSession = async (req, res) => {
    try {
        const { user_id, problem_id, problem_title, topic } = req.body;

        if (!user_id || !problem_title || !topic) {
            return res.status(400).json({
                error: 'user_id, problem_title and topic are required',
            });
        }

        const memory = await readMemory(user_id);

        activeSessions[user_id] = {
            memory,
            problem_id,
            problem_title,
            topic,
            hints_taken: 0,
            hints_earned: 0,
        };

        return res.json({
            status: 'session started',
            user_id,
            has_memory: Boolean(memory),
            memory_preview: memory
                ? memory.slice(0, 200)
                : 'No previous sessions found.',
        });
    } catch (err) {
        return res.status(500).json({ error: 'Failed to start session' });
    }
};

// End Session
const endSession = async (req, res) => {
    try {
        const {
            user_id,
            problem_title,
            topic,
            language,
            hints_taken,
            hints_earned,
            mistakes,
        } = req.body;

        const summary = `
Session summary:
- Problem attempted: ${problem_title}
- Topic: ${topic}
- Language used: ${language}
- Hints taken without earning: ${hints_taken}
- Hints properly earned: ${hints_earned}
- Mistakes observed: ${mistakes?.join(', ') || 'none recorded'}
`.trim();

        const success = await writeMemory(user_id, summary);
        delete activeSessions[user_id];

        return res.json({
            status: 'session ended',
            memory_saved: success,
        });
    } catch (err) {
        return res.status(500).json({ error: 'Failed to end session' });
    }
};

// Get Session Status
const getSessionStatus = (req, res) => {
    const session = activeSessions[req.params.user_id];

    if (!session) {
        return res
            .status(404)
            .json({ error: 'No active session for this user' });
    }

    return res.json({
        user_id: req.params.user_id,
        problem_title: session.problem_title,
        topic: session.topic,
        hints_taken: session.hints_taken,
        hints_earned: session.hints_earned,
    });
};

module.exports = {
    startSession,
    endSession,
    getSessionStatus,
    activeSessions, // export if needed elsewhere
};