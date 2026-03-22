const express = require('express');
const router = express.Router();

const {
    createProblem,
    getProblems,
    getProblemById,
    updateProblem,
    deleteProblem,
} = require('../controller/problemController');

// Create
router.post('/', createProblem);

// Get all (filters: ?topic=dp&difficulty=easy&search=tree)
router.get('/', getProblems);

// Get single
router.get('/:slug', getProblemById);

// Update
router.put('/:id', updateProblem);

// Delete
router.delete('/:id', deleteProblem);

module.exports = router;