const { HindsightClient } = require('@vectorize-io/hindsight-client');
const { HINDSIGHT_API_KEY, HINDSIGHT_ENDPOINT } = require('../config/config');

const client = new HindsightClient({
    baseUrl: HINDSIGHT_ENDPOINT,
    apiKey: HINDSIGHT_API_KEY
});

function getBankId(userId) {
    return `student-${userId}`;
}

async function readMemory(userId) {
    try {
        const bankId = getBankId(userId);
        const results = await client.recall(bankId, 'coding weaknesses, mistakes, hint history, topics struggled, languages used');
        if (!results || !results.results || results.results.length === 0) return '';
        return results.results.map(r => r.text).filter(Boolean).join('\n');
    } catch (err) {
        console.error('Hindsight read error:', err.message);
        return '';
    }
}

async function writeMemory(userId, content) {
    try {
        const bankId = getBankId(userId);
        await client.retain(bankId, content);
        return true;
    } catch (err) {
        console.error('Hindsight write error:', err.message);
        return false;
    }
}

module.exports = { readMemory, writeMemory };