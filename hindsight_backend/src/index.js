const express = require('express');
const cors = require('cors');
const { PORT } = require('./config');

const { router: sessionRouter } = require('./routes/session');
const chatRouter = require('./routes/chat');
const hintRouter = require('./routes/hint');
const codeRouter = require('./routes/codeRunner');
const { router: authRouter } = require('./routes/auth');
const problemsRouter = require('./routes/problems');
const { router: submissionsRouter } = require('./routes/submissions');
const usersRouter = require('./routes/users');
const gamificationRouter = require('./routes/gamification');
const hindsightRouter = require('./routes/hindsight');

const app = express();

app.use(cors({
  origin: ['http://localhost:3000', 'http://localhost:5173'],
  credentials: true
}));
app.use(express.json());

// Existing routes
app.use('/session', sessionRouter);
app.use('/chat', chatRouter);
app.use('/hint', hintRouter);
app.use('/code', codeRouter);

// New routes
app.use('/auth', authRouter);
app.use('/problems', problemsRouter);
app.use('/submissions', submissionsRouter);
app.use('/users', usersRouter);
app.use('/gamification', gamificationRouter);
app.use('/hindsight', hindsightRouter);

app.get('/', (req, res) => {
  res.json({
    status: 'running',
    message: 'Hindsight Coding Mentor API is live.',
    routes: ['/auth', '/problems', '/submissions', '/users', '/session', '/chat', '/hint', '/code', '/gamification']
  });
});

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});