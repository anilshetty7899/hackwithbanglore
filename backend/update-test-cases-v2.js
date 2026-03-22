/**
 * update-test-cases-v2.js
 * Adds function_name and structured test_cases to existing problems
 */
const dotenv = require('dotenv');
dotenv.config();

const db = require('./src/database/db.js');

const PROBLEMS_DATA = {
    'Two Sum': {
        function_name: 'twoSum',
        test_cases: [
            { input: '[ [2,7,11,15], 9 ]', output: '[0, 1]', is_hidden: false },
            { input: '[ [3,2,4], 6 ]', output: '[1, 2]', is_hidden: false },
            { input: '[ [3,3], 6 ]', output: '[0, 1]', is_hidden: true },
        ]
    },
    'Reverse Linked List': {
        function_name: 'reverseList',
        test_cases: [
            { input: '[ [1,2,3,4,5] ]', output: '[5, 4, 3, 2, 1]', is_hidden: false },
            { input: '[ [] ]', output: '[]', is_hidden: true },
        ]
    },
    'Binary Search': {
        function_name: 'search',
        test_cases: [
            { input: '[ [-1,0,3,5,9,12], 9 ]', output: '4', is_hidden: false },
            { input: '[ [-1,0,3,5,9,12], 2 ]', output: '-1', is_hidden: false },
        ]
    },
    'Valid Parentheses': {
        function_name: 'isValid',
        test_cases: [
            { input: '[ "()" ]', output: 'true', is_hidden: false },
            { input: '[ "()[]{}" ]', output: 'true', is_hidden: false },
            { input: '[ "(]" ]', output: 'false', is_hidden: false },
        ]
    },
    'Maximum Subarray': {
        function_name: 'maxSubArray',
        test_cases: [
            { input: '[ [-2,1,-3,4,-1,2,1,-5,4] ]', output: '6', is_hidden: false },
            { input: '[ [1] ]', output: '1', is_hidden: false },
            { input: '[ [5,4,-1,7,8] ]', output: '23', is_hidden: true },
        ]
    },
    'Merge Two Sorted Lists': {
        function_name: 'mergeTwoLists',
        test_cases: [
            { input: '[ [1,2,4], [1,3,4] ]', output: '[1, 1, 2, 3, 4, 4]', is_hidden: false },
        ]
    },
    'Longest Substring Without Repeating Characters': {
        function_name: 'lengthOfLongestSubstring',
        test_cases: [
            { input: '[ "abcabcbb" ]', output: '3', is_hidden: false },
            { input: '[ "bbbbb" ]', output: '1', is_hidden: false },
        ]
    },
    'Container With Most Water': {
        function_name: 'maxArea',
        test_cases: [
            { input: '[ [1,8,6,2,5,4,8,3,7] ]', output: '49', is_hidden: false },
        ]
    },
};

const updateProblems = async () => {
    try {
        await new Promise(res => setTimeout(res, 2000));
        const Problem = require('./src/model/problem.model.js');

        let updated = 0;
        for (const [title, data] of Object.entries(PROBLEMS_DATA)) {
            const result = await Problem.updateOne(
                { title },
                {
                    $set: {
                        function_name: data.function_name,
                        test_cases: data.test_cases
                    }
                }
            );
            if (result.modifiedCount > 0) {
                console.log(`✅ Updated: ${title} (Function: ${data.function_name})`);
                updated++;
            }
        }

        console.log(`\n✅ Done! Updated ${updated} problems.`);
        process.exit(0);
    } catch (err) {
        console.error('Error:', err);
        process.exit(1);
    }
};

updateProblems();
