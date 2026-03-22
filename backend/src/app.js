const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const path = require('path');

const globalErrorHandler = require('./middleware/globalErrorHandler.js');
const responseMessage = require('./constant/responseMessage.js');
const httpError = require('./util/httpError.js');

const { limiter } = require('./util/apiRateLimit');

// 🔹 Routes
const sessionRoutes = require('./api/router/sessionRoutes.js');
const chatRoutes = require('./api/router/chatRouters.js');
const codeExecutionRoutes = require('./api/router/codeExecutionRoutes.js');
const hintRoutes = require('./api/router/hintRouts.js');
const hindsightRoutes = require('./api/router/hindsightRoutes.js');
const authRoutes = require('./api/router/authRoutes.js');
const problemRoutes = require('./api/router/problemRoutes.js');
const submissionRoutes = require('./api/router/submissionRoutes.js');

// 🔥 NEW (Dashboard + Progress)
const userStatsRoutes = require('./api/router/userStatsRoutes.js');
const progressRoutes = require('./api/router/progressRoutes.js');
const userRoutes = require('./api/router/userRoutes.js');
const attachUser = require('./util/authMiddleware.js');


const app = express();

// 🔹 Global Request Logger (dev only)
if (process.env.NODE_ENV !== 'production') {
    app.use((req, _res, next) => {
        console.log(`[Request Trace] ${req.method} ${req.url}`);
        next();
    });
}

app.use(attachUser); // 🔥 applies to ALL routes

// 🔹 CORS
const allowedOrigins = [
    'http://localhost:3000',
    'http://localhost:3001',
    process.env.FRONTEND_URL,
].filter(Boolean);

const corsOptions = {
    origin: function (origin, callback) {
        if (!origin || allowedOrigins.includes(origin)) {
            callback(null, true);
        } else {
            callback(new Error(`CORS: Origin '${origin}' not allowed`), false);
        }
    },
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
    credentials: true,
};

app.use(cors(corsOptions));

// 🔹 Middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(helmet());

// 🔥 FIXED static path
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.use(limiter);

// 🔹 Root
app.get('/', (req, res) => {
    res.send('API is running 🚀');
});

// 🔹 API Routes
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/problem', problemRoutes);
app.use('/api/v1/session', sessionRoutes);
app.use('/api/v1/chat', chatRoutes);
app.use('/api/v1/hint', hintRoutes);
app.use('/api/v1/code', codeExecutionRoutes);
app.use('/api/v1/hindsight', hindsightRoutes);
app.use('/api/v1/submission', submissionRoutes);

// 🔥 Dashboard + Progress
app.use('/api/v1/stats', userStatsRoutes);
app.use('/api/v1/progress', progressRoutes);
app.use('/api/v1/users', userRoutes);

// 🔹 404 Handler
app.use((req, _, next) => {
    try {
        throw new Error(responseMessage.NOT_FOUND('route'));
    } catch (err) {
        httpError(next, err, req, 404);
    }
});

// 🔹 Global Error Handler
app.use(globalErrorHandler);

module.exports = app;