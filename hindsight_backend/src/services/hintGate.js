const { jsonCompletion } = require('./llm');
const { HINT_GATE_PROMPT, GRADE_ANSWER_PROMPT, DIRECT_HINT_PROMPT } = require('../prompts');

async function generateGateQuestions(problemTitle, topic) {
  const prompt = HINT_GATE_PROMPT(problemTitle, topic);
  const raw = await jsonCompletion(
    'You generate concept questions for coding problems. Always respond with valid JSON only.',
    prompt
  );

  try {
    const clean = raw.trim().replace(/```json|```/g, '').trim();
    const data = JSON.parse(clean);
    if (data.questions && data.questions.length >= 2) {
      return data.questions.slice(0, 2);
    }
  } catch (err) {
    console.error('Failed to parse gate questions:', raw);
  }

  return [
    `What is the core concept behind solving a ${topic} problem?`,
    `What would be the first step you take to approach this ${topic} problem?`
  ];
}

async function gradeAnswer(question, answer, acceptableConcepts) {
  const prompt = GRADE_ANSWER_PROMPT(question, answer, acceptableConcepts);
  const raw = await jsonCompletion(
    'You grade student answers to coding concept questions. Always respond with valid JSON only.',
    prompt
  );

  try {
    const clean = raw.trim().replace(/```json|```/g, '').trim();
    const data = JSON.parse(clean);
    return {
      passed: Boolean(data.passed),
      feedback: data.feedback || 'Keep thinking about it!'
    };
  } catch (err) {
    console.error('Failed to parse grade answer:', raw);
    return {
      passed: false,
      feedback: "I had trouble evaluating that. Could you rephrase your answer?"
    };
  }
}

async function generateDirectHint(problemTitle, topic) {
  const prompt = DIRECT_HINT_PROMPT(problemTitle, topic);
  const raw = await jsonCompletion(
    'You are a Socratic coding mentor giving a brief, helpful hint.',
    prompt
  );
  return raw.trim();
}

module.exports = { generateGateQuestions, gradeAnswer, generateDirectHint };