const mongoose = require('mongoose');
const { getMainDb } = require("../database/db");

const hintUsageSchema = new mongoose.Schema(
    {
        user_id: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
            index: true,
        },
        problem_id: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Problem',
            required: true,
            index: true,
        },
        problem_title: String,
        topic: String,
        questions: [String],
        answers_passed: [Boolean],
        attempts: [Number],
        status: {
            type: String,
            enum: ['gate_opened', 'unlocked'],
            default: 'gate_opened',
            index: true,
        },
        hint: String, // 🔥 Store the earned hint text
    },
    { timestamps: true }
);

hintUsageSchema.index({ user_id: 1, problem_id: 1, createdAt: -1 });

module.exports = getMainDb().model('HintUsage', hintUsageSchema);
