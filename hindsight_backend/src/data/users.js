const bcrypt = require('bcryptjs');

// In-memory user store keyed by id
const users = new Map();
let nextId = 1;

// Seed a default user for demo
async function seedDefaultUser() {
    const hash = await bcrypt.hash('password123', 10);
    const user = {
        id: 'user-1',
        username: 'alexcoder',
        email: 'alex@codemind.dev',
        passwordHash: hash,
        streak: 14,
        xp: 3240,
        level: 'Intermediate',
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=alexcoder',
        languages: [
            { name: 'Python', proficiency: 78 },
            { name: 'JavaScript', proficiency: 65 },
            { name: 'C++', proficiency: 42 },
        ],
        solvedCount: 47,
        totalAttempts: 89,
        solvedProblems: ['2', '5', '10', '18', '20'],
        createdAt: new Date().toISOString(),
    };
    users.set(user.id, user);
}

// Initialize seed data
seedDefaultUser().catch(err => console.error('Failed to seed default user:', err));

function safeUser(user) {
    if (!user) return null;
    const { passwordHash, ...safe } = user;
    return safe;
}

function findByEmail(email) {
    for (const user of users.values()) {
        if (user.email === email) return user;
    }
    return null;
}

function findById(id) {
    return users.get(id) || null;
}

async function createUser({ username, email, password }) {
    if (findByEmail(email)) {
        throw new Error('Email already registered');
    }
    const passwordHash = await bcrypt.hash(password, 10);
    const id = `user-${++nextId}`;
    const user = {
        id,
        username,
        email,
        passwordHash,
        streak: 0,
        xp: 0,
        level: 'Beginner',
        avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${username}`,
        languages: [
            { name: 'Python', proficiency: 0 },
            { name: 'JavaScript', proficiency: 0 },
            { name: 'C++', proficiency: 0 },
        ],
        solvedCount: 0,
        totalAttempts: 0,
        solvedProblems: [],
        createdAt: new Date().toISOString(),
    };
    users.set(id, user);
    return safeUser(user);
}

async function validateCredentials(email, password) {
    const user = findByEmail(email);
    if (!user) return null;
    const valid = await bcrypt.compare(password, user.passwordHash);
    return valid ? user : null;
}

function updateUser(id, updates) {
    const user = users.get(id);
    if (!user) return null;
    Object.assign(user, updates);
    users.set(id, user);
    return safeUser(user);
}

module.exports = {
    findByEmail,
    findById,
    createUser,
    validateCredentials,
    updateUser,
    safeUser,
};
