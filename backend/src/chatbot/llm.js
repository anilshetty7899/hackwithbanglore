const Groq = require('groq-sdk');
const { GROQ_API_KEY } = require('../config/config');

const client = new Groq({ apiKey: GROQ_API_KEY });
const MODEL = 'llama-3.3-70b-versatile';

async function chatCompletion(systemPrompt, messages) {
    try {
        const response = await client.chat.completions.create({
            model: MODEL,
            messages: [
                { role: 'system', content: systemPrompt },
                ...messages
            ],
            temperature: 0.7,
            max_tokens: 1024
        });
        return response.choices[0].message.content;
    } catch (err) {
        console.error('Groq chat error:', err.message);
        return "I'm having trouble thinking right now. Please try again in a moment.";
    }
}

async function jsonCompletion(systemPrompt, userMessage) {
    try {
        const response = await client.chat.completions.create({
            model: MODEL,
            messages: [
                { role: 'system', content: systemPrompt },
                { role: 'user', content: userMessage }
            ],
            temperature: 0.3,
            max_tokens: 512
        });
        return response.choices[0].message.content;
    } catch (err) {
        console.error('Groq JSON error:', err.message);
        return '{"error": "LLM call failed"}';
    }
}

module.exports = { chatCompletion, jsonCompletion };