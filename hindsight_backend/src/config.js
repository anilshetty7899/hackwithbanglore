require('dotenv').config({ path: require('path').resolve(__dirname, '../.env') });

const config = {
  GROQ_API_KEY: process.env.groq_API || '',
  HINDSIGHT_API_KEY: process.env.hindsight_api || '',
  HINDSIGHT_ENDPOINT: process.env.hindsight_api_endpoint || '',
  JWT_SECRET: process.env.JWT_SECRET || 'hindsight-dev-secret-change-in-production',
  PORT: process.env.PORT || 8000
};

// Warn (not throw) for AI keys — server runs fine without them for non-AI routes
if (!config.GROQ_API_KEY) console.warn('[WARN] groq_API not set — AI chat/hint routes will fail');
if (!config.HINDSIGHT_API_KEY) console.warn('[WARN] hindsight_api not set — memory routes will fail');
if (!config.HINDSIGHT_ENDPOINT) console.warn('[WARN] hindsight_api_endpoint not set — memory routes will fail');

module.exports = config;