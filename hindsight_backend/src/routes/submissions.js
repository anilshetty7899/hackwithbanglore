const express = require('express');
const router = express.Router();
const axios = require('axios');
const { getProblemById } = require('../data/problems');
const { findById, updateUser, safeUser } = require('../data/users');

// In-memory submissions store
const submissions = [
    {
        id: 's-1',
        userId: 'user-1',
        problemId: '1',
        problemTitle: 'Two Sum',
        verdict: 'Accepted',
        language: 'python',
        runtime: '82ms',
        memory: '14.2MB',
        timestamp: new Date(Date.now() - 86400000 * 2).toISOString()
    },
    {
        id: 's-2',
        userId: 'user-1',
        problemId: '2',
        problemTitle: 'Add Two Numbers',
        verdict: 'Accepted',
        language: 'javascript',
        runtime: '110ms',
        memory: '18.5MB',
        timestamp: new Date(Date.now() - 86400000).toISOString()
    },
    {
        id: 's-3',
        userId: 'user-1',
        problemId: '20',
        problemTitle: 'Valid Parentheses',
        verdict: 'Accepted',
        language: 'python',
        runtime: '45ms',
        memory: '12.1MB',
        timestamp: new Date().toISOString()
    }
];
let submissionCounter = 4;

const JUDGE0_URL = 'https://ce.judge0.com';

const LANGUAGE_IDS = {
    python: 71,
    javascript: 63,
    java: 62,
    cpp: 54,
    c: 50
};

async function runSingleTestCase(code, wrapperCode, language, testCase) {
    const langId = LANGUAGE_IDS[language?.toLowerCase()];
    if (!langId) throw new Error(`Unsupported language: ${language}`);

    // Combine user code with wrapper that handles I/O
    const wrapper = wrapperCode?.[language?.toLowerCase()] || '';
    const fullCode = code + '\n\n' + wrapper;

    const encodedCode = Buffer.from(fullCode).toString('base64');
    const encodedStdin = Buffer.from(testCase.stdin || '').toString('base64');

    const response = await axios.post(
        `${JUDGE0_URL}/submissions`,
        {
            source_code: encodedCode,
            language_id: langId,
            stdin: encodedStdin,
            base64_encoded: true,
            wait: true
        },
        {
            params: { base64_encoded: 'true', wait: 'true' },
            headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
            timeout: 20000
        }
    );

    const data = response.data;
    const decode = val => val ? Buffer.from(val, 'base64').toString().trim() : '';
    const stdout = decode(data.stdout);
    const stderr = decode(data.stderr) || decode(data.compile_output);
    const statusDesc = data.status?.description || 'Unknown';

    return {
        stdout,
        stderr,
        status: statusDesc,
        expected: testCase.expectedOutput,
        passed: stdout === testCase.expectedOutput
    };
}

// POST /submissions — full judge with test cases
router.post('/', async (req, res) => {
    const { user_id, problem_id, code, language } = req.body;

    if (!problem_id || !code || !language) {
        return res.status(400).json({ error: 'problem_id, code, and language are required' });
    }

    const problem = getProblemById(problem_id);
    if (!problem) {
        return res.status(404).json({ error: 'Problem not found' });
    }

    const testCases = problem.testCases || [];
    const wrapperCode = problem.wrapperCode || {};

    let results = [];
    let errorMessage = null;

    try {
        for (let i = 0; i < testCases.length; i++) {
            const result = await runSingleTestCase(code, wrapperCode, language, testCases[i]);
            results.push({
                testCase: i + 1,
                input: testCases[i].stdin,
                expected: testCases[i].expectedOutput,
                actual: result.stdout,
                passed: result.passed,
                status: result.status,
                stderr: result.stderr
            });
            // Stop on compile error
            if (result.status === 'Compilation Error') {
                errorMessage = result.stderr;
                break;
            }
        }
    } catch (err) {
        return res.status(500).json({ error: `Execution failed: ${err.message}` });
    }

    const passedCount = results.filter(r => r.passed).length;
    const totalCount = testCases.length;
    const allPassed = passedCount === totalCount && !errorMessage;

    const verdict = errorMessage
        ? 'Compilation Error'
        : allPassed
            ? 'Accepted'
            : results.some(r => r.status === 'Time Limit Exceeded')
                ? 'Time Limit Exceeded'
                : results.some(r => r.status === 'Runtime Error (NZEC)' || r.status === 'Runtime Error')
                    ? 'Runtime Error'
                    : 'Wrong Answer';

    // Record submission
    const submission = {
        id: `s-${submissionCounter++}`,
        userId: user_id || 'guest',
        problemId: problem_id,
        problemTitle: problem.title,
        verdict,
        language,
        runtime: '-',
        memory: '-',
        timestamp: new Date().toISOString(),
        code,
        testResults: results
    };
    submissions.push(submission);

    // Update user stats if authenticated
    if (user_id && user_id !== 'guest') {
        const user = findById(user_id);
        if (user) {
            const newAttempts = (user.totalAttempts || 0) + 1;
            let newSolvedCount = user.solvedCount || 0;
            let solvedProblems = [...(user.solvedProblems || [])];
            if (allPassed && !solvedProblems.includes(problem_id)) {
                solvedProblems.push(problem_id);
                newSolvedCount++;
            }
            // Gain XP: 10 for attempt, 50 for first acceptance
            const xpGain = allPassed && !user.solvedProblems?.includes(problem_id) ? 60 : 10;
            const newXp = (user.xp || 0) + xpGain;
            // Level up thresholds
            const level = newXp < 500 ? 'Beginner' : newXp < 1500 ? 'Intermediate' : newXp < 4000 ? 'Advanced' : 'Expert';
            updateUser(user_id, {
                totalAttempts: newAttempts,
                solvedCount: newSolvedCount,
                solvedProblems,
                xp: newXp,
                level
            });
        }
    }

    res.json({
        submissionId: submission.id,
        verdict,
        passed: passedCount,
        total: totalCount,
        runtime: '-',
        memory: '-',
        testResults: results,
        errorMessage: errorMessage || undefined
    });
});

// GET /submissions?user_id=
router.get('/', (req, res) => {
    const { user_id, problem_id } = req.query;
    let result = [...submissions];
    if (user_id) result = result.filter(s => s.userId === user_id);
    if (problem_id) result = result.filter(s => s.problemId === problem_id);
    // Return newest first, omit code for list view
    res.json(
        result.reverse().slice(0, 20).map(({ code, testResults, ...rest }) => rest)
    );
});

// GET /submissions/:id — full detail
router.get('/:id', (req, res) => {
    const sub = submissions.find(s => s.id === req.params.id);
    if (!sub) return res.status(404).json({ error: 'Submission not found' });
    res.json(sub);
});

module.exports = { router, submissions };
