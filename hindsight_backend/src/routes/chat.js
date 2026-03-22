const express = require('express');
const router = express.Router();
const { chatCompletion } = require('../services/llm');
const { SOCRATIC_SYSTEM_PROMPT } = require('../prompts');
const { activeSessions } = require('./session');

const HINT_TRIGGERS = [
  'hint', 'help me', 'i give up', 'just tell me',
  "i don't know", "i dont know", 'stuck', 'lost',
  'solution', 'answer', 'tell me how'
];

function isHintRequest(message) {
  const lowered = message.toLowerCase();
  return HINT_TRIGGERS.some(trigger => lowered.includes(trigger));
}

router.post('/message', async (req, res) => {
  const { user_id, message, conversation_history, problem_title, problem_description } = req.body;

  const session = activeSessions[user_id];

  const memoryContext = session?.memory
    ? `STUDENT MEMORY CONTEXT (use this to personalize your responses):\n${session.memory}\n\nBased on this history, you already know this student's patterns. Reference their past mistakes naturally when relevant.`
    : 'STUDENT MEMORY CONTEXT: This is a new student with no history yet.';

  const hintsEarned = session?.hints_earned || 0;

  if (isHintRequest(message) && hintsEarned === 0) {
    return res.json({
      type: 'hint_request_detected',
      message: 'It looks like you want a hint. Let me ask you two quick questions first to make sure the hint will actually help you. Head to the hint section!',
      redirect_to_hint_gate: true
    });
  }

  const earnedHintContext = hintsEarned > 0
    ? "\n\nNOTE: The student has passed the concept gate. You may now give them a direct, concise hint as requested."
    : "";

  const systemPrompt = SOCRATIC_SYSTEM_PROMPT.replace('{memory_context}', memoryContext) + earnedHintContext;

  const messages = conversation_history?.length
    ? [...conversation_history, { role: 'user', content: message }]
    : [
      { role: 'user', content: `[Context: I am working on the problem '${problem_title}'. Description: ${problem_description}]` },
      { role: 'user', content: message }
    ];

  const response = await chatCompletion(systemPrompt, messages);

  res.json({
    type: 'message',
    message: response,
    redirect_to_hint_gate: false
  });
});

module.exports = router;