const dotenvFlow = require('dotenv-flow');

dotenvFlow.config();

const config = {
    ENV: process.env.ENV || 'development',
    PORT: process.env.PORT || 3000,
    SERVER_URL: process.env.SERVER_URL,
    DATABASE_URL: process.env.DATABASE_URL,

    // Existing APIs
    GEMINI_API_KEY: process.env.GEMINI_API_KEY,
    GEMINI_API_KEY1: process.env.GEMINI_API_KEY1,

    // Auth
    JWT_SECRET: process.env.JWT_SECRET,
    JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN,

    // 🔥 Added (your new ones)
    GROQ_API_KEY: process.env.groq_API,
    HINDSIGHT_API_KEY: process.env.hindsight_api,
    HINDSIGHT_ENDPOINT: process.env.hindsight_api_endpoint,

    // Optional Redis (kept commented if not used)
    // REDIS_URL: process.env.REDIS_URL,
    // REDIS_HOST: process.env.REDIS_HOST,
    // REDIS_PORT: process.env.REDIS_PORT,
    // REDIS_PASSWORD: process.env.REDIS_PASSWORD,
};

if (!config.GROQ_API_KEY) {
    throw new Error('groq_API is missing from .env');
}

if (!config.HINDSIGHT_API_KEY) {
    throw new Error('hindsight_api is missing from .env');
}

if (!config.HINDSIGHT_ENDPOINT) {
    throw new Error('hindsight_api_endpoint is missing from .env');
}

module.exports = config;