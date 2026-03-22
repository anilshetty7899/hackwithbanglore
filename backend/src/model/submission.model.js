const mongoose = require('mongoose');
const { getMainDb } = require("../database/db");

const submissionSchema = new mongoose.Schema(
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

        code: {
            type: String,
            required: true,
        },

        language: {
            type: String,
            enum: ['cpp', 'python', 'javascript', 'java', 'c'],
            required: true,
            index: true,
        },

        status: {
            type: String,
            enum: [
                'pending',
                'accepted',
                'wrong_answer',
                'runtime_error',
                'compile_error',
            ],
            default: 'pending',
            index: true,
        },

        stdout: String,
        stderr: String,

        execution_time: Number, // ✅ fixed
        memory: Number,         // ✅ fixed

        mistakes: [String],

        attempt_number: {
            type: Number,
            default: 1,
        },

        // 🔥 better than attempt_number
        is_first_solved: {
            type: Boolean,
            default: false,
        },

        is_solved: {
            type: Boolean,
            default: false,
            index: true,
        },
    },
    { timestamps: true }
);

// 🔥 Indexes for fast queries
submissionSchema.index({ user_id: 1, createdAt: -1 });
submissionSchema.index({ user_id: 1, problem_id: 1 });

module.exports = getMainDb().model('Submission', submissionSchema);