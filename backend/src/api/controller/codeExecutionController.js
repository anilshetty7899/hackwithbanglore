const axios = require('axios');

const JUDGE0_URL = process.env.JUDGE0_URL || 'http://localhost:2358';

const LANGUAGE_IDS = {
    python: 71,
    javascript: 63,
    java: 62,
    cpp: 54,
    c: 50,
};

/**
 * Execute Code via Judge0
 */
const runCode = async (req, res) => {
    try {
        const { code, language, stdin = '' } = req.body;

        if (!code || code.trim() === '') {
            return res.status(400).json({
                status: 'error',
                message: 'Code cannot be empty',
            });
        }

        const languageId = LANGUAGE_IDS[language?.toLowerCase()];
        if (!languageId) {
            return res.json({
                status: 'error',
                message: `Unsupported language: ${language}. Choose from: ${Object.keys(LANGUAGE_IDS).join(', ')}`,
            });
        }

        const encodedCode = Buffer.from(code).toString('base64');
        const encodedStdin = Buffer.from(stdin).toString('base64');

        const response = await axios.post(
            `${JUDGE0_URL}/submissions`,
            {
                source_code: encodedCode,
                language_id: languageId,
                stdin: encodedStdin,
                base64_encoded: true,
                wait: true,
            },
            {
                params: { base64_encoded: 'true', wait: 'true' },
                headers: {
                    'Content-Type': 'application/json',
                    Accept: 'application/json',
                },
                timeout: 20000,
            }
        );

        const data = response.data;

        const decode = (val) =>
            val ? Buffer.from(val, 'base64').toString().trim() : '';

        const stdout = decode(data.stdout);
        const stderr = decode(data.stderr) || decode(data.compile_output);
        const status = data.status?.description || 'Unknown';

        return res.json({
            status: 'success',
            result: status,
            stdout,
            stderr,
            time: data.time,
            memory: data.memory,
        });
    } catch (err) {
        return res.json({
            status: 'error',
            message: `Code execution failed: ${err.message}`,
        });
    }
};

module.exports = {
    runCode,
};