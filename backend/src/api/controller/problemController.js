const Problem = require('../../model/problem.model');

/**
 * CREATE Problem
 */
const slugify = (title) =>
    title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');

exports.createProblem = async (req, res) => {
    try {
        const data = req.body;

        if (Array.isArray(data)) {
            const formatted = data.map(p => ({
                ...p,
                slug: slugify(p.title) // 🔥 FIX
            }));

            const problems = await Problem.insertMany(formatted, {
                ordered: false,
            });

            return res.json({ success: true, data: problems });
        }

        const problem = await Problem.create({
            ...data,
            slug: slugify(data.title) // 🔥 FIX
        });

        return res.json({ success: true, data: problem });

    } catch (err) {
        return res.status(500).json({
            message: err.message
        });
    }
};
/**
 * GET All Problems (with filters)
 */
exports.getProblems = async (req, res) => {
    try {
        const { topic, difficulty, search } = req.query;

        const query = {};

        if (topic) query.topic = topic;
        if (difficulty) query.difficulty = difficulty;

        if (search) {
            query.title = { $regex: search, $options: "i" };
        }

        const problems = await Problem.find(query)
            .select("title slug difficulty tags acceptance") // include acceptance
            .sort({ createdAt: -1 })
            .limit(50)
            .lean();

        const formatted = problems.map(p => ({
            id: p._id,
            title: p.title,
            slug: p.slug,
            difficulty: capitalize(p.difficulty),
            tags: p.tags || [],
            acceptance: p.acceptance || 0,
            aiPriority: "Medium", // 🔥 temp (or compute later)
            status: "unsolved",   // 🔥 temp (user-specific later)
        }));

        return res.json(formatted);
    } catch (err) {
        return res.status(500).json({ message: "Failed to fetch problems" });
    }
};

const capitalize = (str) =>
    str.charAt(0).toUpperCase() + str.slice(1);

/**
 * GET Single Problem
 */
exports.getProblemById = async (req, res) => {
    try {
        const problem = await Problem.findOne({ slug: req.params.slug });

        if (!problem) {
            return res.status(404).json({ message: "Problem not found" });
        }

        return res.json(problem);
    } catch (err) {
        return res.status(500).json({ message: "Failed to fetch problem" });
    }
};

/**
 * UPDATE Problem
 */
exports.updateProblem = async (req, res) => {
    try {
        const updated = await Problem.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true }
        );

        if (!updated) {
            return res.status(404).json({ message: 'Problem not found' });
        }

        return res.json(updated);
    } catch (err) {
        return res.status(500).json({ message: 'Failed to update problem' });
    }
};

/**
 * DELETE Problem
 */
exports.deleteProblem = async (req, res) => {
    try {
        const deleted = await Problem.findByIdAndDelete(req.params.id);

        if (!deleted) {
            return res.status(404).json({ message: 'Problem not found' });
        }

        return res.json({ message: 'Problem deleted successfully' });
    } catch (err) {
        return res.status(500).json({ message: 'Failed to delete problem' });
    }
};