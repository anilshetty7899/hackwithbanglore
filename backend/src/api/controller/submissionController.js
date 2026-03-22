const Submission = require('../../model/submission.model');
const User = require('../../model/userModel');
const Problem = require('../../model/problem.model');
const axios = require('axios');

const JUDGE0_URL = process.env.JUDGE0_URL || 'http://localhost:2358';

const LANGUAGE_IDS = {
    python: 71,
    javascript: 63,
    java: 62,
    cpp: 54,
    c: 50,
};

// ─────────────────────────────────────────────────────────────────────────────
//  Helper: run one test case through Judge0
// ─────────────────────────────────────────────────────────────────────────────
async function runTestCase(code, language, stdin) {
    const langId = LANGUAGE_IDS[language?.toLowerCase()];
    if (!langId) throw new Error(`Unsupported language: ${language}`);

    const encodedCode = Buffer.from(code).toString('base64');
    const encodedStdin = Buffer.from(stdin || '').toString('base64');

    const response = await axios.post(
        `${JUDGE0_URL}/submissions`,
        {
            source_code: encodedCode,
            language_id: langId,
            stdin: encodedStdin,
            base64_encoded: true,
            wait: true,
        },
        {
            params: { base64_encoded: 'true', wait: 'true' },
            headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
            timeout: 25000,
        }
    );

    const data = response.data;
    const decode = (val) => (val ? Buffer.from(val, 'base64').toString().trim() : '');

    return {
        stdout: decode(data.stdout),
        stderr: decode(data.stderr) || decode(data.compile_output),
        statusDesc: data.status?.description || 'Unknown',
        time: data.time,
        memory: data.memory,
    };
}

// ─────────────────────────────────────────────────────────────────────────────
//  CREATE SUBMISSION  (simple record save — no execution)
// ─────────────────────────────────────────────────────────────────────────────
exports.createSubmission = async (req, res) => {
    try {
        const {
            user_id,
            problem_id,
            code,
            language,
            status,
            stdout,
            stderr,
            execution_time,
            memory,
            mistakes = [],
        } = req.body;

        const last = await Submission.findOne({ user_id, problem_id })
            .sort({ attempt_number: -1 });

        const attempt_number = last ? last.attempt_number + 1 : 1;
        const is_solved = status === 'accepted';

        const submission = await Submission.create({
            user_id,
            problem_id,
            code,
            language,
            status,
            stdout,
            stderr,
            execution_time,
            memory,
            attempt_number,
            mistakes,
            is_solved,
        });

        return res.status(201).json(submission);
    } catch (err) {
        return res.status(500).json({ message: 'Failed to create submission' });
    }
};

// ─────────────────────────────────────────────────────────────────────────────
//  JUDGE SUBMISSION  (run all test cases → store result → update user stats)
// ─────────────────────────────────────────────────────────────────────────────
exports.judgeSubmission = async (req, res) => {
    try {
        const { user_id, problem_id, code, language, is_dry_run = false } = req.body;

        if (!problem_id || !code || !language) {
            return res.status(400).json({ error: 'problem_id, code, and language are required' });
        }

        const langKey = language.toLowerCase();
        if (!LANGUAGE_IDS[langKey]) {
            return res.status(400).json({
                error: `Unsupported language: ${language}. Choose from: ${Object.keys(LANGUAGE_IDS).join(', ')}`,
            });
        }

        // ── Fetch problem from MongoDB ──────────────────────────────────────
        const problem = await Problem.findById(problem_id);
        if (!problem) return res.status(404).json({ error: 'Problem not found' });

        const testCases = problem.test_cases || [];
        if (testCases.length === 0) {
            return res.status(400).json({ error: 'Problem has no test cases configured' });
        }

        // ── Run each test case ───────────────────────────────────────────────
        const results = [];
        let errorMessage = null;
        let totalTime = 0;
        let maxMemory = 0;

        for (let i = 0; i < testCases.length; i++) {
            const tc = testCases[i];
            let wrappedCode = code;

            // 🔥 DELUXE WRAPPER: call the function automatically if function_name is defined
            if (problem.function_name) {
                if (langKey === 'python') {
                    wrappedCode = `${code}\n\nimport json, sys\ntry:\n    args = json.loads('''${tc.input}''')\n    print(json.dumps(${problem.function_name}(*args)))\nexcept Exception as e:\n    print(e, file=sys.stderr)\n    sys.exit(1)`;
                } else if (langKey === 'javascript') {
                    wrappedCode = `${code}\n\ntry {\n    const args = JSON.parse('${tc.input}');\n    console.log(JSON.stringify(${problem.function_name}(...args)));\n} catch (err) {\n    console.error(err);\n    process.exit(1);\n}`;
                }
                // (Add C++, Java wrappers if needed later)
            }

            let result;
            try {
                result = await runTestCase(wrappedCode, langKey, tc.input);
            } catch (err) {
                return res.status(500).json({ error: `Execution failed: ${err.message}` });
            }

            // Standardize comparison: remove spaces and brackets if possible, or just trim.
            // Best is to compare as JSON objects if possible.
            const normalize = (s) => (s || '').replace(/\s+/g, '').replace(/\[/g, '').replace(/\]/g, '').trim();
            const passed = normalize(result.stdout) === normalize(tc.output);

            results.push({
                testCase: i + 1,
                input: tc.input,
                expected: tc.output,
                actual: result.stdout,
                passed,
                status: result.statusDesc,
                stderr: result.stderr,
                isHidden: tc.is_hidden,
            });

            if (result.time) totalTime = Math.max(totalTime, parseFloat(result.time) * 1000);
            if (result.memory) maxMemory = Math.max(maxMemory, result.memory);

            if (result.statusDesc === 'Compilation Error') {
                errorMessage = result.stderr;
                break;
            }
        }

        // ── Determine verdict ────────────────────────────────────────────────
        const passedCount = results.filter(r => r.passed).length;
        const totalCount = results.length;
        const allPassed = passedCount === totalCount && !errorMessage;

        const verdict = errorMessage
            ? 'compile_error'
            : allPassed
                ? 'accepted'
                : results.some(r => r.status === 'Time Limit Exceeded')
                    ? 'time_limit_exceeded'
                    : results.some(r => r.status.startsWith('Runtime Error'))
                        ? 'runtime_error'
                        : 'wrong_answer';

        // ── Persist submission ───────────────────────────────────────────────
        let submissionId = null;
        if (!is_dry_run) {
            const last = await Submission.findOne({ user_id, problem_id }).sort({ attempt_number: -1 });
            const attempt_number = last ? last.attempt_number + 1 : 1;

            const submission = await Submission.create({
                user_id,
                problem_id,
                code,
                language: langKey,
                status: verdict,
                stdout: results.map(r => r.actual).join('\n'),
                stderr: errorMessage || '',
                execution_time: Math.round(totalTime),
                memory: maxMemory,
                attempt_number,
                is_solved: allPassed,
            });
            submissionId = submission._id;
        }

        // ── Update user stats if accepted ────────────────────────────────────
        if (!is_dry_run && user_id && allPassed) {
            const user = await User.findById(user_id);
            if (user) {
                const alreadySolved = user.solvedProblems.some(
                    (id) => id.toString() === problem_id.toString()
                );

                const xpGain = alreadySolved ? 10 : 60;   // 60 XP first solve, 10 for re-solve
                const newXp = (user.xp || 0) + xpGain;
                const newLevel =
                    newXp < 500 ? 'Beginner' :
                        newXp < 1500 ? 'Intermediate' :
                            newXp < 4000 ? 'Advanced' : 'Expert';

                const updates = {
                    $inc: { totalAttempts: 1, xp: xpGain },
                    $set: { level: newLevel },
                };

                if (!alreadySolved) {
                    updates.$inc.solvedCount = 1;
                    updates.$addToSet = { solvedProblems: problem_id };

                    // Track language proficiency
                    const langEntry = user.languages.find(l => l.language === langKey);
                    if (langEntry) {
                        updates.$inc[`languages.${user.languages.indexOf(langEntry)}.solved`] = 1;
                    } else {
                        updates.$push = { languages: { language: langKey, solved: 1 } };
                    }
                }

                await User.findByIdAndUpdate(user_id, updates);
            }
        } else if (!is_dry_run && user_id) {
            // Track attempt even if not accepted
            await User.findByIdAndUpdate(user_id, { $inc: { totalAttempts: 1 } });
        }

        // ── Respond ─────────────────────────────────────────────────────────
        // Hide hidden test case details
        const publicResults = results.map(r => ({
            testCase: r.testCase,
            passed: r.passed,
            status: r.status,
            ...(r.isHidden
                ? {}
                : { input: r.input, expected: r.expected, actual: r.actual, stderr: r.stderr }),
        }));

        return res.json({
            submissionId,
            verdict,
            passed: passedCount,
            total: totalCount,
            runtime: totalTime ? `${Math.round(totalTime)}ms` : '-',
            memory: maxMemory ? `${(maxMemory / 1024).toFixed(1)}MB` : '-',
            testResults: publicResults,
            errorMessage: errorMessage || undefined,
        });

    } catch (err) {
        console.error('[judgeSubmission] Error:', err);
        return res.status(500).json({ message: 'Judge failed', error: err.message });
    }
};

// ─────────────────────────────────────────────────────────────────────────────
//  GET all submissions for a user
// ─────────────────────────────────────────────────────────────────────────────
exports.getUserSubmissions = async (req, res) => {
    try {
        const { user_id } = req.params;
        const submissions = await Submission.find({ user_id })
            .sort({ createdAt: -1 });
        return res.json(submissions);
    } catch (err) {
        return res.status(500).json({ message: 'Failed to fetch submissions' });
    }
};

// ─────────────────────────────────────────────────────────────────────────────
//  GET submissions for a problem
// ─────────────────────────────────────────────────────────────────────────────
exports.getProblemSubmissions = async (req, res) => {
    try {
        const { user_id, problem_id } = req.query;
        const submissions = await Submission.find({ user_id, problem_id })
            .sort({ attempt_number: 1 });
        return res.json(submissions);
    } catch (err) {
        return res.status(500).json({ message: 'Failed to fetch submissions' });
    }
};

// ─────────────────────────────────────────────────────────────────────────────
//  GET user progress (solved count, attempts)
// ─────────────────────────────────────────────────────────────────────────────
exports.getUserProgress = async (req, res) => {
    try {
        const { user_id } = req.params;

        const totalSolved = await Submission.distinct('problem_id', {
            user_id,
            is_solved: true,
        });

        const totalAttempts = await Submission.countDocuments({ user_id });

        return res.json({
            solved_count: totalSolved.length,
            total_attempts: totalAttempts,
        });
    } catch (err) {
        return res.status(500).json({ message: 'Failed to fetch progress' });
    }
};