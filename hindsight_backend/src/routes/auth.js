const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const { createUser, validateCredentials, findById, safeUser } = require('../data/users');
const { JWT_SECRET } = require('../config');

function signToken(userId) {
    return jwt.sign({ userId }, JWT_SECRET, { expiresIn: '7d' });
}

function authMiddleware(req, res, next) {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : null;
    if (!token) return res.status(401).json({ error: 'No token provided' });
    try {
        const payload = jwt.verify(token, JWT_SECRET);
        req.userId = payload.userId;
        next();
    } catch {
        return res.status(401).json({ error: 'Invalid or expired token' });
    }
}

// POST /auth/register
router.post('/register', async (req, res) => {
    const { username, email, password } = req.body;
    if (!username || !email || !password) {
        return res.status(400).json({ error: 'username, email, and password are required' });
    }
    if (password.length < 6) {
        return res.status(400).json({ error: 'Password must be at least 6 characters' });
    }
    try {
        const user = await createUser({ username, email, password });
        const token = signToken(user.id);
        res.status(201).json({ token, user });
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

// POST /auth/login
router.post('/login', async (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) {
        return res.status(400).json({ error: 'email and password are required' });
    }
    const user = await validateCredentials(email, password);
    if (!user) {
        return res.status(401).json({ error: 'Invalid email or password' });
    }
    const token = signToken(user.id);
    res.json({ token, user: safeUser(user) });
});

// GET /auth/me
router.get('/me', authMiddleware, (req, res) => {
    const user = findById(req.userId);
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json(safeUser(user));
});

module.exports = { router, authMiddleware };
