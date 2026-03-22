const express = require('express');
const router = express.Router();

const LEARNING_PATH = [
    { id: 'lp-1', title: 'Arrays & Hashing', status: 'completed', problemIds: ['1', '20'], x: 50, y: 10, connections: ['lp-2', 'lp-3'] },
    { id: 'lp-2', title: 'Two Pointers', status: 'completed', problemIds: ['7', '8'], x: 25, y: 22, connections: ['lp-4'] },
    { id: 'lp-3', title: 'Stack', status: 'completed', problemIds: ['4'], x: 75, y: 22, connections: ['lp-5'] },
    { id: 'lp-4', title: 'Binary Search', status: 'current', problemIds: ['3', '15'], x: 20, y: 34, connections: ['lp-6'] },
    { id: 'lp-5', title: 'Sliding Window', status: 'current', problemIds: ['6', '17'], x: 80, y: 34, connections: ['lp-7'] },
    { id: 'lp-6', title: 'Linked List', status: 'locked', problemIds: ['2', '5'], x: 30, y: 46, connections: ['lp-8'] },
    { id: 'lp-7', title: 'Trees', status: 'locked', problemIds: ['16'], x: 70, y: 46, connections: ['lp-8'] },
    { id: 'lp-8', title: 'Tries', status: 'locked', problemIds: ['19'], x: 50, y: 58, connections: ['lp-9', 'lp-10'] },
    { id: 'lp-9', title: 'Graphs', status: 'locked', problemIds: ['10', '18'], x: 30, y: 70, connections: ['lp-11'] },
    { id: 'lp-10', title: 'Dynamic Programming', status: 'locked', problemIds: ['9', '13'], x: 70, y: 70, connections: ['lp-12'] },
    { id: 'lp-11', title: 'Backtracking', status: 'locked', problemIds: [], x: 25, y: 82, connections: ['lp-13'] },
    { id: 'lp-12', title: 'Greedy', status: 'locked', problemIds: ['11'], x: 75, y: 82, connections: ['lp-13'] },
    { id: 'lp-13', title: 'Intervals', status: 'locked', problemIds: ['14'], x: 50, y: 90, connections: ['lp-14'] },
    { id: 'lp-14', title: 'Advanced Patterns', status: 'locked', problemIds: ['12'], x: 50, y: 98, connections: [] },
];

const SKILL_TREE = [
    { id: 'arrays', title: 'Arrays & Strings', icon: 'Package', status: 'mastered', xpRequired: 300, xpEarned: 300, prerequisites: [], problemCount: 20, description: 'Master the basics of arrays, strings and two-pointer techniques.', tier: 0 },
    { id: 'hashmaps', title: 'Hash Maps & Sets', icon: 'Folder', status: 'mastered', xpRequired: 250, xpEarned: 250, prerequisites: [], problemCount: 15, description: 'Key-value lookups and set operations for O(1) answers.', tier: 0 },
    { id: 'linked-list', title: 'Linked Lists', icon: 'Link', status: 'in-progress', xpRequired: 350, xpEarned: 210, prerequisites: ['arrays'], problemCount: 18, description: 'Singly, doubly, and circular linked lists with pointer manipulation.', tier: 1 },
    { id: 'stacks-queues', title: 'Stacks & Queues', icon: 'BookOpen', status: 'available', xpRequired: 300, xpEarned: 0, prerequisites: ['arrays'], problemCount: 16, description: 'LIFO/FIFO patterns, monotonic stacks, and sliding windows.', tier: 1 },
    { id: 'binary-search', title: 'Binary Search', icon: 'Search', status: 'available', xpRequired: 280, xpEarned: 0, prerequisites: ['arrays'], problemCount: 14, description: 'Search in O(log n) — sorted arrays, rotated arrays, answer-space.', tier: 1 },
    { id: 'trees', title: 'Binary Trees', icon: 'TreePalm', status: 'locked', xpRequired: 400, xpEarned: 0, prerequisites: ['linked-list', 'stacks-queues'], problemCount: 22, description: 'Tree traversals, height, diameter, and path problems.', tier: 2 },
    { id: 'bst', title: 'Binary Search Trees', icon: 'Trees', status: 'locked', xpRequired: 380, xpEarned: 0, prerequisites: ['trees', 'binary-search'], problemCount: 18, description: 'BST invariant, insertion, deletion, and balanced BSTs.', tier: 2 },
    { id: 'graphs', title: 'Graphs & BFS/DFS', icon: 'Network', status: 'locked', xpRequired: 500, xpEarned: 0, prerequisites: ['trees'], problemCount: 25, description: 'BFS, DFS, topological sort, union-find, shortest paths.', tier: 3 },
    { id: 'heap', title: 'Heaps & Priority Queues', icon: 'Hammer', status: 'locked', xpRequired: 420, xpEarned: 0, prerequisites: ['trees'], problemCount: 16, description: 'Min/max heaps, K-th element, merge K sorted lists.', tier: 3 },
    { id: 'dp', title: 'Dynamic Programming', icon: 'Puzzle', status: 'locked', xpRequired: 600, xpEarned: 0, prerequisites: ['graphs', 'heap'], problemCount: 30, description: 'Memoization, tabulation, classic DP patterns.', tier: 4 },
];

const BOSS_DATA = {
    name: 'The Graph Dragon',
    description: 'A legendary dynamic-programming + graph beast. The community must collectively submit 500 accepted solutions before time runs out.',
    difficulty: 'Hard',
    hp: 500,
    hpRemaining: 312,
    timeLeft: { days: 4, hours: 11, minutes: 28 },
    rewards: ['500 XP', 'Boss Slayer Badge', '3 Freeze Cards'],
    topContributors: [
        { rank: 1, username: 'algo_wizard', hits: 24, avatar: 'https://api.dicebear.com/7.x/pixel-art/svg?seed=wizard' },
        { rank: 2, username: 'codebreaker99', hits: 19, avatar: 'https://api.dicebear.com/7.x/pixel-art/svg?seed=codebreaker' },
        { rank: 3, username: 'bytehunter', hits: 15, avatar: 'https://api.dicebear.com/7.x/pixel-art/svg?seed=bytehunter' },
        { rank: 4, username: 'recursive_rose', hits: 11, avatar: 'https://api.dicebear.com/7.x/pixel-art/svg?seed=rose' },
        { rank: 5, username: 'you', hits: 7, avatar: 'https://api.dicebear.com/7.x/pixel-art/svg?seed=you', isYou: true },
    ],
    problem: {
        id: 'boss-week-12',
        title: 'Shortest Path in Weighted DAG with Constraints',
        tags: ['Graph', 'Dynamic Programming', 'Topological Sort'],
    },
};

router.get('/path', (req, res) => res.json(LEARNING_PATH));
router.get('/skill-tree', (req, res) => res.json(SKILL_TREE));
router.get('/boss', (req, res) => res.json(BOSS_DATA));

module.exports = router;
