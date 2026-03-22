const mongoose = require('mongoose');
const { jsonCompletion } = require('../../service/llm');
const { activeSessions } = require('./sessionController');
const {
    HINT_GATE_PROMPT,
    GRADE_ANSWER_PROMPT,
    DIRECT_HINT_PROMPT,
} = require('../../constant/prompts');

const HintUsage = require('../../model/hintUsage.model');

// In-memory hint gate store per user (can move to Redis later)
const hintGates = {};

// ─────────────────────────────────────────────────────────────────────────────
//  STEP 1: Request hint — opens the gate, sends 2 concept questions
// ─────────────────────────────────────────────────────────────────────────────
const requestHint = async (req, res) => {
    const { user_id, problem_title, topic, problem_id } = req.body;

    if (!user_id || !problem_title || !topic) {
        return res.status(400).json({ error: 'user_id, problem_title, and topic are required' });
    }

    const userObjectId = new mongoose.Types.ObjectId(user_id);
    const session = activeSessions[user_id];
    const problemTitle = problem_title || session?.problem_title || 'this problem';
    const problemTopic = topic || session?.topic || 'coding';

    const prompt = HINT_GATE_PROMPT(problemTitle, problemTopic);
    const raw = await jsonCompletion(
        'You generate concept questions for coding problems. Always respond with valid JSON only.',
        prompt
    );

    let questions;
    try {
        const clean = raw.trim().replace(/```json|```/g, '').trim();
        const data = JSON.parse(clean);
        questions = data.questions?.slice(0, 2);
    } catch {
        questions = null;
    }

    // Fallback questions if LLM fails
    if (!questions || questions.length < 2) {
        questions = [
            `What is the core concept behind solving a ${problemTopic} problem?`,
            `What would be your first step to approach this ${problemTopic} problem?`,
        ];
    }

    hintGates[user_id] = {
        questions,
        answers_passed: [false, false],
        attempts: [0, 0],
        problem_title: problemTitle,
        topic: problemTopic,
        problem_id: problem_id || session?.problem_id,
    };

    // 🔥 Persist hint request
    if (problem_id || session?.problem_id) {
        await HintUsage.create({
            user_id: userObjectId,
            problem_id: problem_id || session?.problem_id,
            problem_title: problemTitle,
            topic: problemTopic,
            questions,
            answers_passed: [false, false],
            attempts: [0, 0],
            status: 'gate_opened',
        });
    }

    return res.json({
        status: 'gate_opened',
        questions,
        message: 'Answer both questions correctly to earn your hint.',
    });
};

// ─────────────────────────────────────────────────────────────────────────────
//  STEP 2: Submit an answer to one of the gate questions
// ─────────────────────────────────────────────────────────────────────────────
const answerHintGate = async (req, res) => {
    const { user_id, question_index, answer } = req.body;
    if (!user_id) return res.status(400).json({ error: 'user_id is required' });

    const userObjectId = new mongoose.Types.ObjectId(user_id);

    const gate = hintGates[user_id];
    if (!gate) {
        return res.status(404).json({ error: 'No active hint gate. Call /hint/request first.' });
    }

    if (question_index !== 0 && question_index !== 1) {
        return res.status(400).json({ error: 'question_index must be 0 or 1' });
    }

    const question = gate.questions[question_index];
    gate.attempts[question_index]++;

    const gradePrompt = GRADE_ANSWER_PROMPT(question, answer, `concepts related to ${gate.topic}`);
    const raw = await jsonCompletion(
        'You grade student answers to coding concept questions. Always respond with valid JSON only.',
        gradePrompt
    );

    let passed = false;
    let feedback = 'Keep thinking about it!';

    try {
        const clean = raw.trim().replace(/```json|```/g, '').trim();
        const data = JSON.parse(clean);
        passed = Boolean(data.passed);
        feedback = data.feedback || feedback;
    } catch {
        // LLM parse failed, use fallback
    }

    gate.answers_passed[question_index] = passed;
    const bothPassed = gate.answers_passed.every(Boolean);

    let hint = null;

    if (bothPassed) {
        const session = activeSessions[user_id];
        if (session) session.hints_earned = (session.hints_earned || 0) + 1;

        // 🔥 Generate the actual earned hint via LLM
        // First, fetch previous hints for this user/problem to ensure uniqueness
        const previousRecords = await HintUsage.find({
            user_id: userObjectId,
            problem_id: gate.problem_id,
            status: 'unlocked'
        }).select('hint').lean();

        const previous_hints = previousRecords
            .map(r => r.hint)
            .filter(Boolean);

        const hintPrompt = DIRECT_HINT_PROMPT(gate.problem_title, gate.topic, previous_hints);
        const hintResponse = await jsonCompletion(
            'You are a Socratic coding mentor giving a brief, helpful hint.',
            hintPrompt
        );
        hint = hintResponse.trim();
        delete hintGates[user_id];
    }

    // 🔥 Update persistent record (Final Update)
    if (gate.problem_id) {
        await HintUsage.findOneAndUpdate(
            { user_id: userObjectId, problem_id: gate.problem_id, status: 'gate_opened' },
            {
                $set: {
                    answers_passed: gate.answers_passed,
                    attempts: gate.attempts,
                    status: bothPassed ? 'unlocked' : 'gate_opened',
                    hint: hint || undefined, // Store the hint if generated
                },
            },
            { sort: { createdAt: -1 } }
        );
    }

    if (bothPassed) {
        return res.json({
            status: 'hint_earned',
            passed: true,
            feedback,
            hint_unlocked: true,
            hint,
            message: 'Well done! You have earned your hint. Here it is:',
        });
    }

    return res.json({
        status: 'answer_graded',
        passed,
        feedback,
        hint_unlocked: false,
        questions_passed: gate.answers_passed,
        message: 'Keep going — answer both questions to unlock the hint.',
    });
};

// ─────────────────────────────────────────────────────────────────────────────
//  LEGACY: Direct hint gate (diagnostic questions without grading)
// ─────────────────────────────────────────────────────────────────────────────
const hintGate = async (req, res) => {
    const { user_id, message } = req.body;

    const session = activeSessions[user_id];
    if (!session) {
        return res.status(400).json({ error: 'No active session' });
    }

    const systemPrompt = `
You are a coding mentor.
Before giving a hint, ask 2 short diagnostic questions to understand:
- What the student has tried
- Where they are stuck
- What they think is the next step

Rules:
- Do NOT give hint yet
- Keep it concise
- Questions only
`;

    const questions = await jsonCompletion(systemPrompt, message);
    return res.json({ type: 'hint_gate_questions', questions });
};

// ─────────────────────────────────────────────────────────────────────────────
//  LEGACY: Generate direct hint (no gate)
// ─────────────────────────────────────────────────────────────────────────────
const generateHint = async (req, res) => {
    const { user_id, answers } = req.body;

    const session = activeSessions[user_id];
    if (!session) return res.status(400).json({ error: 'No active session' });

    session.hints_taken = (session.hints_taken || 0) + 1;

    const systemPrompt = `
You are a coding mentor.

Context:
- Problem: ${session.problem_title}
- Topic: ${session.topic}
- Past mistakes: ${session.memory || 'none'}

Based on student's answers:
${answers}

Rules:
- Give ONLY a small hint (not full solution)
- Guide thinking, not answer directly
- Keep it short (2-4 lines)
`;

    const hint = await jsonCompletion(systemPrompt, 'Generate a helpful hint');
    return res.json({ type: 'hint', hint, hints_taken: session.hints_taken });
};

// ─────────────────────────────────────────────────────────────────────────────
//  LEGACY: Mark hint as earned manually
// ─────────────────────────────────────────────────────────────────────────────
const markHintEarned = (req, res) => {
    const { user_id } = req.body;
    const session = activeSessions[user_id];
    if (!session) return res.status(400).json({ error: 'No active session' });

    session.hints_earned = (session.hints_earned || 0) + 1;
    return res.json({ status: 'hint earned', hints_earned: session.hints_earned });
};

module.exports = {
    requestHint,
    answerHintGate,
    hintGate,
    generateHint,
    markHintEarned,
};