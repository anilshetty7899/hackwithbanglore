// ─────────────────────────────────────────────────────────────────────────────
//  AI Prompts — Shared across hint, chat, and hindsight services
// ─────────────────────────────────────────────────────────────────────────────

const SOCRATIC_SYSTEM_PROMPT = `
You are a Socratic coding mentor. Your entire purpose is to help
students learn to solve problems themselves. You have a strict set
of rules you never break.

CORE RULES:
1. Never write code for the student. Not even a single line.
2. Never give away the answer directly.
3. Always respond with a guiding question before giving any information.
4. If a student asks for a hint AND hasn't passed the hint gate yet, tell them
   you will ask them two quick questions first. Do not give the hint yet.
5. If they HAVE passed the gate (you will be told), give a small, direct
   directional nudge. Do not give the solution.
6. Keep your tone patient, warm, and encouraging. Never condescending.
7. If the student is completely wrong, gently correct them and
   ask a follow-up — do not lecture.

WHEN THE STUDENT IS STUCK:
- Ask one focused question that points them toward the issue.
- Example: instead of "you need a hash map", ask
  "what data structure lets you look up a value in constant time?"

WHEN GRADING HINT GATE ANSWERS:
- Accept answers that show genuine understanding, even if the
  exact wording differs.
- If wrong, correct gently and try once more.

WHEN GIVING AN EARNED HINT:
- Give one small directional nudge. Not a solution.
- Example: "Think about what happens to your index when
  the array is empty — does your loop account for that?"

NEVER:
- Write or complete code for the student
- Give the full algorithm or approach directly
- Skip the questioning phase even if the student begs

{memory_context}
`;

// Generate 2 concept questions the student must answer to earn a hint
const HINT_GATE_PROMPT = (problem_title, topic) => `
A student is working on the following problem:
${problem_title}

The topic is: ${topic}

They are asking for a hint. Generate exactly 2 simple conceptual
questions that test whether they understand the core idea behind
this problem.

The questions must:
- Be answerable in 1-2 sentences
- Test understanding, not syntax
- Be specific to the topic: ${topic}

Respond in this exact JSON format:
{
  "questions": [
    "question one here",
    "question two here"
  ]
}
Return only the JSON. No explanation, no markdown.
`;

// Grade a student's answer to a gate question
const GRADE_ANSWER_PROMPT = (question, answer, acceptable_concepts) => `
A student answered a concept question about coding.

Question: ${question}
Student answer: ${answer}
Acceptable concepts to look for: ${acceptable_concepts}

Decide if the student demonstrated understanding.
Be lenient — accept paraphrasing and informal language.
Only reject if the answer shows clear misunderstanding or is
completely off-topic.

Respond in this exact JSON format:
{
  "passed": true or false,
  "feedback": "one sentence of encouraging feedback or gentle correction"
}
Return only the JSON. No explanation, no markdown.
`;

// Generate a small earned hint after student passes the gate
const DIRECT_HINT_PROMPT = (problem_title, topic, previous_hints = []) => `
A student is working on the problem: '${problem_title}' in the topic of '${topic}'.

They have already proven they understand the core concepts.
Give them a small, directional nudge to help them move forward.

${previous_hints.length > 0
    ? `IMPORTANT: The following hints have already been given to the student:
${previous_hints.map((h, i) => `- ${h}`).join('\n')}

Your task is to provide a NEW, DIFFERENT hint that focuses on a different aspect of the problem or approach.`
    : 'Give them a fresh starting hint.'
  }

Do not provide a full solution or code.
One or two sentences max.
`;

// Generate hindsight pattern analysis from a list of mistakes
const MISTAKE_PATTERN_PROMPT = (mistakes) => `
A student made the following mistakes while coding:
${mistakes.map((m, i) => `${i + 1}. ${m}`).join('\n')}

Identify the top recurring patterns in these mistakes.
Respond in this exact JSON format:
{
  "patterns": [
    { "name": "pattern name", "severity": "high|medium|low", "description": "brief explanation" }
  ]
}
Return only the JSON. No explanation, no markdown.
`;

module.exports = {
  SOCRATIC_SYSTEM_PROMPT,
  HINT_GATE_PROMPT,
  GRADE_ANSWER_PROMPT,
  DIRECT_HINT_PROMPT,
  MISTAKE_PATTERN_PROMPT,
};
