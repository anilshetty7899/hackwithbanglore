const express = require('express');
const router = express.Router();
const { generateGateQuestions, gradeAnswer, generateDirectHint } = require('../services/hintGate');
const { activeSessions } = require('./session');

const hintGates = {};

router.post('/request', async (req, res) => {
  const { user_id, problem_title, topic } = req.body;

  const questions = await generateGateQuestions(problem_title, topic);

  hintGates[user_id] = {
    questions,
    answers_passed: [false, false],
    attempts: [0, 0]
  };

  res.json({
    status: 'gate_opened',
    questions,
    message: 'Answer both questions correctly to earn your hint.'
  });
});

router.post('/answer', async (req, res) => {
  const { user_id, question_index, answer } = req.body;

  const gate = hintGates[user_id];
  if (!gate) {
    return res.status(404).json({ error: 'No active hint gate. Request a hint first.' });
  }

  if (question_index !== 0 && question_index !== 1) {
    return res.status(400).json({ error: 'question_index must be 0 or 1' });
  }

  const question = gate.questions[question_index];
  gate.attempts[question_index]++;

  const result = await gradeAnswer(question, answer, `concepts related to ${question}`);
  gate.answers_passed[question_index] = result.passed;

  const bothPassed = gate.answers_passed.every(Boolean);

  if (bothPassed) {
    const session = activeSessions[user_id];
    if (session) session.hints_earned++;

    // Generate the actual hint now that they've earned it
    const directHint = await generateDirectHint(session?.problem_title || 'this problem', session?.topic || 'coding');

    delete hintGates[user_id];

    return res.json({
      status: 'hint_earned',
      passed: true,
      feedback: result.feedback,
      hint_unlocked: true,
      hint: directHint,
      message: 'Well done! You have earned your hint. Here it is:'
    });
  }

  res.json({
    status: 'answer_graded',
    passed: result.passed,
    feedback: result.feedback,
    hint_unlocked: false,
    questions_passed: gate.answers_passed,
    message: 'Keep going — answer both questions to unlock the hint.'
  });
});

module.exports = router;