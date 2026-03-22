const express = require('express');
const router = express.Router();
const { getProblemsPublic, getProblemPublic } = require('../data/problems');

// GET /problems
router.get('/', (req, res) => {
    const problems = getProblemsPublic();
    res.json(problems);
});

// GET /problems/:id
router.get('/:id', (req, res) => {
    const problem = getProblemPublic(req.params.id);
    if (!problem) {
        return res.status(404).json({ error: 'Problem not found' });
    }
    res.json(problem);
});

module.exports = router;
