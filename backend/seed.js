const dotenv = require('dotenv');
const path = require('path');
dotenv.config();

const db = require('./src/database/db.js');
const { PROBLEMS } = require('../hindsight_hackathon_backend-hindsight_final/src/data/problems.js');

const seedDB = async () => {
    try {
        console.log("Waiting for DB connection...");
        // db.js calls connectToDatabases() immediately on require.
        // We just need to give it a second to finish
        await new Promise(res => setTimeout(res, 2000));

        const Problem = require('./src/model/problem.model.js');

        await Problem.deleteMany({});
        console.log("Cleared existing problems");

        for (let p of PROBLEMS) {
            await Problem.create({
                title: p.title,
                slug: p.slug || p.id,
                description: p.description,
                starter_code: p.starterCode || {},
                topic: p.tags && p.tags.length > 0 ? p.tags[0].toLowerCase() : 'general',
                difficulty: p.difficulty ? p.difficulty.toLowerCase() : 'easy',
                tags: p.tags || [],
                constraints: p.constraints ? p.constraints.join('\n') : '',
                examples: p.examples || [],
                test_cases: p.testCases || [],
                acceptance: p.acceptance || 0,
            });
        }

        console.log(`Database successfully seeded with ${PROBLEMS.length} problems!`);
        process.exit(0);
    } catch (err) {
        console.error("Error seeding DB:", err);
        process.exit(1);
    }
}

seedDB();
