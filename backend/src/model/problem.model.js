const mongoose = require('mongoose');
const { getMainDb } = require("../database/db")
const problemSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true,
            trim: true,
            unique: true, // 🔥 avoid duplicate problems
        },

        slug: {
            type: String,
            unique: true,
            index: true,
        },

        description: {
            type: String,
            required: true,
        },
        starter_code: {
            type: Map,
            of: String,
            default: {},
            require: true,
        },
        topic: {
            type: String,
            required: true,
            lowercase: true,
            index: true,
        },

        difficulty: {
            type: String,
            enum: ['easy', 'medium', 'hard'],
            default: 'easy',
            index: true,
        },

        tags: {
            type: [String],
            default: [],
            index: true,
        },

        constraints: String,

        examples: [
            {
                input: String,
                output: String,
                explanation: String,
            },
        ],

        // 🔥 Add test cases (for Judge0)
        test_cases: [
            {
                input: String,
                output: String,
                is_hidden: { type: Boolean, default: true },
            },
        ],

        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
        },
        function_name: {
            type: String,
            trim: true,
        },
    },
    { timestamps: true }
);


// 🔥 Text search
problemSchema.index({ title: 'text', description: 'text' });


// 🔥 Auto-generate slug
problemSchema.pre('save', function (next) {
    if (!this.slug) {
        this.slug = this.title
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/(^-|-$)/g, '');
    }
    next();
});

module.exports = getMainDb().model('Problem', problemSchema);