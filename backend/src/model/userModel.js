const mongoose = require('mongoose');
const { getMainDb } = require("../database/db")

const userSchema = new mongoose.Schema({
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true,
    },
    password: {
        type: String,
        required: true,
    },
    name: String,
    role: { type: String, default: 'user' },

    // --- Progress / XP ---
    xp:          { type: Number, default: 0 },
    level:       { type: String, default: 'Beginner' }, // Beginner | Intermediate | Advanced | Expert
    streak:      { type: Number, default: 0 },           // current daily streak
    solvedCount: { type: Number, default: 0 },           // total unique problems solved
    totalAttempts: { type: Number, default: 0 },

    // Array of problem ObjectIds solved (for dedup)
    solvedProblems: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Problem' }],

    // Language proficiency breakdown: [{ language: 'python', solved: 12 }]
    languages: [
        {
            language: { type: String },
            solved:   { type: Number, default: 0 },
        }
    ],
}, { timestamps: true });

module.exports = getMainDb().model('User', userSchema);