const Groq = require('groq-sdk');
const { GROQ_API_KEY } = require('../config/config');

const client = new Groq({ apiKey: GROQ_API_KEY });

const MODEL = 'llama-3.3-70b-versatile';

// Base system prompt (customize per use-case)
const BASE_SYSTEM_PROMPT = `
You are an intelligent coding assistant helping users solve problems.
- Give hints, not full solutions unless asked.
- Be concise and structured.
- Adapt based on user's past mistakes and session context.
`;

/**
 * Build system prompt dynamically using session context
 */
function buildSystemPrompt({ memory, topic, problem_title }) {
    return `
${BASE_SYSTEM_PROMPT}

Context:
- Problem: ${problem_title}
- Topic: ${topic}
- Past Memory: ${memory || 'No prior data'}

Instructions:
- Personalize guidance using memory
- Avoid repeating mistakes
- Encourage learning over spoon-feeding
`.trim();
}

/**
 * Generic Chat Completion (used by chatbot)
 */
async function generateChatResponse({
    messages,
    sessionContext = {},
    temperature = 0.7,
    max_tokens = 1024,
}) {
    try {
        const systemPrompt = buildSystemPrompt(sessionContext);

        const response = await client.chat.completions.create({
            model: MODEL,
            messages: [
                { role: 'system', content: systemPrompt },
                ...messages,
            ],
            temperature,
            max_tokens,
        });

        return response.choices?.[0]?.message?.content || '';
    } catch (err) {
        console.error('Chatbot error:', err.message);
        return "I'm having trouble responding right now. Try again.";
    }
}

/**
 * Structured JSON response (for evaluation, hints, scoring etc.)
 */
async function generateJSONResponse({
    systemPrompt,
    userMessage,
    temperature = 0.3,
    max_tokens = 512,
}) {
    try {
        const response = await client.chat.completions.create({
            model: MODEL,
            messages: [
                { role: 'system', content: systemPrompt },
                { role: 'user', content: userMessage },
            ],
            temperature,
            max_tokens,
        });

        return response.choices?.[0]?.message?.content || '{}';
    } catch (err) {
        console.error('JSON response error:', err.message);
        return '{"error": "LLM call failed"}';
    }
}

module.exports = {
    generateChatResponse,
    generateJSONResponse,
};