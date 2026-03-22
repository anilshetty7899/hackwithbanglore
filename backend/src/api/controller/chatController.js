const { chatCompletion } = require('../../service/llm');
const { SOCRATIC_SYSTEM_PROMPT } = require('../../constant/prompt');
const { activeSessions } = require('./sessionController');

const HINT_TRIGGERS = [
    'hint', 'help me', 'i give up', 'just tell me',
    "i don't know", "i dont know", 'stuck', 'lost',
    'solution', 'answer', 'tell me how'
];

function isHintRequest(message = '') {
    const lowered = message.toLowerCase();
    return HINT_TRIGGERS.some(trigger => lowered.includes(trigger));
}

/**
 * Chat message handler
 */
const sendMessage = async (req, res) => {
    try {
        const {
            user_id,
            message,
            conversation_history,
            problem_title,
            problem_description
        } = req.body;

        if (!user_id || !message) {
            return res.status(400).json({
                error: 'user_id and message are required'
            });
        }

        const session = activeSessions[user_id];

        const memoryContext = session?.memory
            ? `STUDENT MEMORY CONTEXT (use this to personalize your responses):\n${session.memory}\n\nBased on this history, you already know this student's patterns. Reference their past mistakes naturally when relevant.`
            : 'STUDENT MEMORY CONTEXT: This is a new student with no history yet.';

        // 🚨 Hint detection
        if (isHintRequest(message)) {
            return res.json({
                type: 'hint_request_detected',
                message:
                    'It looks like you want a hint. Let me ask you two quick questions first to make sure the hint will actually help you. Head to the hint section!',
                redirect_to_hint_gate: true,
            });
        }

        const systemPrompt = SOCRATIC_SYSTEM_PROMPT.replace(
            '{memory_context}',
            memoryContext
        );

        const messages = conversation_history?.length
            ? [...conversation_history, { role: 'user', content: message }]
            : [
                {
                    role: 'user',
                    content: `[Context: I am working on the problem '${problem_title}'. Description: ${problem_description}]`,
                },
                { role: 'user', content: message },
            ];

        const response = await chatCompletion(systemPrompt, messages);

        return res.json({
            type: 'message',
            message: response,
            redirect_to_hint_gate: false,
        });
    } catch (err) {
        return res.status(500).json({
            error: 'Failed to process chat message',
        });
    }
};

module.exports = {
    sendMessage,
};