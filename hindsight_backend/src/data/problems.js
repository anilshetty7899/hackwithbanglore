// Full problem set with test cases for Judge0 evaluation
// test cases use stdin (serialized) + expected stdout

const PROBLEMS = [
    {
        id: '1',
        title: 'Two Sum',
        difficulty: 'Easy',
        tags: ['Array', 'Hash Table'],
        acceptance: 49.2,
        description: 'Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target.\n\nYou may assume that each input would have exactly one solution, and you may not use the same element twice.',
        examples: [
            { input: 'nums = [2,7,11,15], target = 9', output: '[0,1]', explanation: 'Because nums[0] + nums[1] == 9, we return [0, 1].' }
        ],
        constraints: ['2 <= nums.length <= 10^4', '-10^9 <= nums[i] <= 10^9'],
        starterCode: {
            python: 'def twoSum(nums, target):\n    # Your code here\n    pass',
            javascript: 'function twoSum(nums, target) {\n    // Your code here\n}',
            cpp: 'vector<int> twoSum(vector<int>& nums, int target) {\n    // Your code here\n}'
        },
        aiPriority: 'High',
        aiReason: 'You failed 3 similar problems involving hash maps',
        status: 'unsolved',
        testCases: [
            { stdin: '2 7 11 15\n9', expectedOutput: '0 1' },
            { stdin: '3 2 4\n6', expectedOutput: '1 2' },
            { stdin: '3 3\n6', expectedOutput: '0 1' }
        ],
        wrapperCode: {
            python: `
import sys
data = sys.stdin.read().split()
nums = list(map(int, data[:-1]))
target = int(data[-1])
result = twoSum(nums, target)
print(result[0], result[1])
`,
            javascript: `
const lines = require('fs').readFileSync('/dev/stdin','utf8').trim().split('\\n');
const nums = lines[0].split(' ').map(Number);
const target = Number(lines[1]);
const result = twoSum(nums, target);
console.log(result.join(' '));
`
        }
    },
    {
        id: '2',
        title: 'Reverse Linked List',
        difficulty: 'Easy',
        tags: ['Linked List', 'Recursion'],
        acceptance: 72.5,
        description: 'Given the head of a singly linked list, reverse the list, and return the reversed list.',
        examples: [{ input: 'head = [1,2,3,4,5]', output: '[5,4,3,2,1]', explanation: 'The list is reversed.' }],
        constraints: ['0 <= Number of nodes <= 5000'],
        starterCode: {
            python: 'def reverseList(head):\n    pass',
            javascript: 'function reverseList(head) {\n    \n}',
            cpp: 'ListNode* reverseList(ListNode* head) {\n    \n}'
        },
        aiPriority: null,
        aiReason: '',
        status: 'solved',
        testCases: [
            { stdin: '1 2 3 4 5', expectedOutput: '5 4 3 2 1' },
            { stdin: '1 2', expectedOutput: '2 1' },
            { stdin: '1', expectedOutput: '1' }
        ],
        wrapperCode: {
            python: `
import sys
data = list(map(int, sys.stdin.read().split()))

class ListNode:
    def __init__(self, val=0, next=None):
        self.val = val
        self.next = next

head = None
for v in reversed(data):
    head = ListNode(v, head)

result = reverseList(head)
out = []
while result:
    out.append(str(result.val))
    result = result.next
print(' '.join(out))
`
        }
    },
    {
        id: '3',
        title: 'Binary Search',
        difficulty: 'Easy',
        tags: ['Array', 'Binary Search'],
        acceptance: 54.3,
        description: 'Given an array of integers nums which is sorted in ascending order, and an integer target, write a function to search target in nums. If target exists, then return its index. Otherwise, return -1.',
        examples: [{ input: 'nums = [-1,0,3,5,9,12], target = 9', output: '4', explanation: '9 exists in nums and its index is 4.' }],
        constraints: ['1 <= nums.length <= 10^4', 'All integers in nums are unique'],
        starterCode: {
            python: 'def search(nums, target):\n    pass',
            javascript: 'function search(nums, target) {\n    \n}',
            cpp: 'int search(vector<int>& nums, int target) {\n    \n}'
        },
        aiPriority: 'High',
        aiReason: 'Off-by-one errors detected in 4 binary search attempts',
        status: 'attempted',
        testCases: [
            { stdin: '-1 0 3 5 9 12\n9', expectedOutput: '4' },
            { stdin: '-1 0 3 5 9 12\n2', expectedOutput: '-1' },
            { stdin: '5\n5', expectedOutput: '0' }
        ],
        wrapperCode: {
            python: `
import sys
lines = sys.stdin.read().strip().split('\\n')
nums = list(map(int, lines[0].split()))
target = int(lines[1])
print(search(nums, target))
`
        }
    },
    {
        id: '4',
        title: 'Valid Parentheses',
        difficulty: 'Easy',
        tags: ['String', 'Stack'],
        acceptance: 40.1,
        description: "Given a string s containing just the characters '(', ')', '{', '}', '[' and ']', determine if the input string is valid.",
        examples: [{ input: 's = \"()\"', output: 'true', explanation: 'The string has matching brackets.' }],
        constraints: ['1 <= s.length <= 10^4'],
        starterCode: {
            python: 'def isValid(s):\n    pass',
            javascript: 'function isValid(s) {\n    \n}',
            cpp: 'bool isValid(string s) {\n    \n}'
        },
        aiPriority: 'Medium',
        aiReason: 'Stack-based problems are a weak area',
        status: 'unsolved',
        testCases: [
            { stdin: '()', expectedOutput: 'true' },
            { stdin: '()[]{} ', expectedOutput: 'true' },
            { stdin: '(]', expectedOutput: 'false' },
            { stdin: '([)]', expectedOutput: 'false' }
        ],
        wrapperCode: {
            python: `
import sys
s = sys.stdin.read().strip()
result = isValid(s)
print('true' if result else 'false')
`
        }
    },
    {
        id: '5',
        title: 'Merge Two Sorted Lists',
        difficulty: 'Easy',
        tags: ['Linked List', 'Recursion'],
        acceptance: 60.8,
        description: 'You are given the heads of two sorted linked lists list1 and list2. Merge the two lists into one sorted list.',
        examples: [{ input: 'list1 = [1,2,4], list2 = [1,3,4]', output: '[1,1,2,3,4,4]', explanation: 'Merged in sorted order.' }],
        constraints: ['0 <= Number of nodes <= 50'],
        starterCode: {
            python: 'def mergeTwoLists(l1, l2):\n    pass',
            javascript: 'function mergeTwoLists(l1, l2) {\n    \n}',
            cpp: 'ListNode* mergeTwoLists(ListNode* l1, ListNode* l2) {\n    \n}'
        },
        aiPriority: null,
        aiReason: '',
        status: 'solved',
        testCases: [
            { stdin: '1 2 4\n1 3 4', expectedOutput: '1 1 2 3 4 4' },
            { stdin: '\n', expectedOutput: '' },
            { stdin: '\n0', expectedOutput: '0' }
        ],
        wrapperCode: {
            python: `
import sys
lines = sys.stdin.read().split('\\n')

class ListNode:
    def __init__(self, val=0, next=None):
        self.val = val
        self.next = next

def makeList(nums):
    head = None
    for v in reversed(nums):
        head = ListNode(v, head)
    return head

l1_vals = [int(x) for x in lines[0].split() if x]
l2_vals = [int(x) for x in lines[1].split() if x] if len(lines) > 1 else []

l1 = makeList(l1_vals)
l2 = makeList(l2_vals)

result = mergeTwoLists(l1, l2)
out = []
while result:
    out.append(str(result.val))
    result = result.next
print(' '.join(out))
`
        }
    },
    {
        id: '6',
        title: 'Longest Substring Without Repeating Characters',
        difficulty: 'Medium',
        tags: ['Hash Table', 'String', 'Sliding Window'],
        acceptance: 33.8,
        description: 'Given a string s, find the length of the longest substring without repeating characters.',
        examples: [{ input: 's = "abcabcbb"', output: '3', explanation: 'The answer is "abc", with the length of 3.' }],
        constraints: ['0 <= s.length <= 5 * 10^4'],
        starterCode: {
            python: 'def lengthOfLongestSubstring(s):\n    pass',
            javascript: 'function lengthOfLongestSubstring(s) {\n    \n}',
            cpp: 'int lengthOfLongestSubstring(string s) {\n    \n}'
        },
        aiPriority: 'High',
        aiReason: 'Sliding window is your #1 mistake pattern',
        status: 'attempted',
        testCases: [
            { stdin: 'abcabcbb', expectedOutput: '3' },
            { stdin: 'bbbbb', expectedOutput: '1' },
            { stdin: 'pwwkew', expectedOutput: '3' },
            { stdin: '', expectedOutput: '0' }
        ],
        wrapperCode: {
            python: `
import sys
s = sys.stdin.read().strip()
print(lengthOfLongestSubstring(s))
`
        }
    },
    {
        id: '7',
        title: 'Container With Most Water',
        difficulty: 'Medium',
        tags: ['Array', 'Two Pointers', 'Greedy'],
        acceptance: 54.0,
        description: 'You are given an integer array height of length n. Find two lines that together with the x-axis form a container, such that the container contains the most water.',
        examples: [{ input: 'height = [1,8,6,2,5,4,8,3,7]', output: '49', explanation: 'The max area is between index 1 and 8.' }],
        constraints: ['n == height.length', '2 <= n <= 10^5'],
        starterCode: {
            python: 'def maxArea(height):\n    pass',
            javascript: 'function maxArea(height) {\n    \n}',
            cpp: 'int maxArea(vector<int>& height) {\n    \n}'
        },
        aiPriority: 'Medium',
        aiReason: 'Two pointer technique needs practice',
        status: 'unsolved',
        testCases: [
            { stdin: '1 8 6 2 5 4 8 3 7', expectedOutput: '49' },
            { stdin: '1 1', expectedOutput: '1' }
        ],
        wrapperCode: {
            python: `
import sys
height = list(map(int, sys.stdin.read().split()))
print(maxArea(height))
`
        }
    },
    {
        id: '8',
        title: '3Sum',
        difficulty: 'Medium',
        tags: ['Array', 'Two Pointers', 'Sorting'],
        acceptance: 32.2,
        description: 'Given an integer array nums, return all the triplets [nums[i], nums[j], nums[k]] such that i != j, i != k, and j != k, and nums[i] + nums[j] + nums[k] == 0.',
        examples: [{ input: 'nums = [-1,0,1,2,-1,-4]', output: '[[-1,-1,2],[-1,0,1]]', explanation: 'The distinct triplets are shown.' }],
        constraints: ['3 <= nums.length <= 3000'],
        starterCode: {
            python: 'def threeSum(nums):\n    pass',
            javascript: 'function threeSum(nums) {\n    \n}',
            cpp: 'vector<vector<int>> threeSum(vector<int>& nums) {\n    \n}'
        },
        aiPriority: null,
        aiReason: '',
        status: 'unsolved',
        testCases: [
            { stdin: '-1 0 1 2 -1 -4', expectedOutput: '-1 -1 2\n-1 0 1' },
            { stdin: '0 1 1', expectedOutput: '' },
            { stdin: '0 0 0', expectedOutput: '0 0 0' }
        ],
        wrapperCode: {
            python: `
import sys
nums = list(map(int, sys.stdin.read().split()))
result = threeSum(nums)
for triplet in result:
    print(' '.join(map(str, triplet)))
`
        }
    },
    {
        id: '9',
        title: 'Coin Change',
        difficulty: 'Medium',
        tags: ['Array', 'Dynamic Programming', 'BFS'],
        acceptance: 41.5,
        description: 'You are given an integer array coins representing coins of different denominations and an integer amount representing a total amount of money. Return the fewest number of coins needed.',
        examples: [{ input: 'coins = [1,5,11], amount = 11', output: '3', explanation: '11 = 5 + 5 + 1' }],
        constraints: ['1 <= coins.length <= 12'],
        starterCode: {
            python: 'def coinChange(coins, amount):\n    pass',
            javascript: 'function coinChange(coins, amount) {\n    \n}',
            cpp: 'int coinChange(vector<int>& coins, int amount) {\n    \n}'
        },
        aiPriority: 'High',
        aiReason: 'DP state transitions are a recurring mistake',
        status: 'attempted',
        testCases: [
            { stdin: '1 2 5\n11', expectedOutput: '3' },
            { stdin: '2\n3', expectedOutput: '-1' },
            { stdin: '1\n0', expectedOutput: '0' }
        ],
        wrapperCode: {
            python: `
import sys
lines = sys.stdin.read().strip().split('\\n')
coins = list(map(int, lines[0].split()))
amount = int(lines[1])
print(coinChange(coins, amount))
`
        }
    },
    {
        id: '10',
        title: 'Number of Islands',
        difficulty: 'Medium',
        tags: ['Array', 'DFS', 'BFS', 'Graph'],
        acceptance: 56.2,
        description: 'Given an m x n 2D binary grid which represents a map of "1"s (land) and "0"s (water), return the number of islands.',
        examples: [{ input: 'grid = [["1","1","0"],["1","1","0"],["0","0","1"]]', output: '2', explanation: 'Two distinct islands.' }],
        constraints: ['m == grid.length', '1 <= m, n <= 300'],
        starterCode: {
            python: 'def numIslands(grid):\n    pass',
            javascript: 'function numIslands(grid) {\n    \n}',
            cpp: 'int numIslands(vector<vector<char>>& grid) {\n    \n}'
        },
        aiPriority: null,
        aiReason: '',
        status: 'solved',
        testCases: [
            { stdin: '1 1 0\n1 1 0\n0 0 1', expectedOutput: '2' },
            { stdin: '1 1 0 1 0\n1 1 0 0 0\n0 0 1 0 0\n0 0 0 1 1', expectedOutput: '3' }
        ],
        wrapperCode: {
            python: `
import sys
lines = [ln for ln in sys.stdin.read().strip().split('\\n') if ln]
grid = [list(line.replace(' ','')) for line in lines]
print(numIslands(grid))
`
        }
    },
    {
        id: '11',
        title: 'Merge Intervals',
        difficulty: 'Medium',
        tags: ['Array', 'Sorting'],
        acceptance: 46.1,
        description: 'Given an array of intervals where intervals[i] = [starti, endi], merge all overlapping intervals.',
        examples: [{ input: 'intervals = [[1,3],[2,6],[8,10],[15,18]]', output: '[[1,6],[8,10],[15,18]]', explanation: 'Intervals [1,3] and [2,6] overlap.' }],
        constraints: ['1 <= intervals.length <= 10^4'],
        starterCode: {
            python: 'def merge(intervals):\n    pass',
            javascript: 'function merge(intervals) {\n    \n}',
            cpp: 'vector<vector<int>> merge(vector<vector<int>>& intervals) {\n    \n}'
        },
        aiPriority: 'Medium',
        aiReason: 'Sorting-based approaches need reinforcement',
        status: 'unsolved',
        testCases: [
            { stdin: '1 3\n2 6\n8 10\n15 18', expectedOutput: '1 6\n8 10\n15 18' },
            { stdin: '1 4\n4 5', expectedOutput: '1 5' }
        ],
        wrapperCode: {
            python: `
import sys
lines = [ln for ln in sys.stdin.read().strip().split('\\n') if ln]
intervals = [list(map(int, ln.split())) for ln in lines]
result = merge(intervals)
for iv in result:
    print(iv[0], iv[1])
`
        }
    },
    {
        id: '12',
        title: 'LRU Cache',
        difficulty: 'Medium',
        tags: ['Hash Table', 'Linked List', 'Design'],
        acceptance: 40.5,
        description: 'Design a data structure that follows the constraints of a Least Recently Used (LRU) cache.',
        examples: [{ input: 'LRUCache(2), put(1,1), put(2,2), get(1)', output: '1', explanation: 'Cache returns value for key 1.' }],
        constraints: ['1 <= capacity <= 3000'],
        starterCode: {
            python: 'class LRUCache:\n    def __init__(self, capacity):\n        pass\n\n    def get(self, key):\n        pass\n\n    def put(self, key, value):\n        pass',
            javascript: 'class LRUCache {\n    constructor(capacity) {}\n    get(key) {}\n    put(key, value) {}\n}',
            cpp: 'class LRUCache {\npublic:\n    LRUCache(int capacity) {}\n    int get(int key) {}\n    void put(int key, int value) {}\n};'
        },
        aiPriority: null,
        aiReason: '',
        status: 'unsolved',
        testCases: [
            { stdin: '2\nput 1 1\nput 2 2\nget 1\nput 3 3\nget 2\nput 4 4\nget 1\nget 3\nget 4', expectedOutput: '1\n-1\n-1\n3\n4' }
        ],
        wrapperCode: {
            python: `
import sys
lines = sys.stdin.read().strip().split('\\n')
cap = int(lines[0])
cache = LRUCache(cap)
for line in lines[1:]:
    parts = line.split()
    if parts[0] == 'get':
        print(cache.get(int(parts[1])))
    elif parts[0] == 'put':
        cache.put(int(parts[1]), int(parts[2]))
`
        }
    },
    {
        id: '13',
        title: 'Word Break',
        difficulty: 'Medium',
        tags: ['Hash Table', 'String', 'Dynamic Programming'],
        acceptance: 45.3,
        description: 'Given a string s and a dictionary of strings wordDict, return true if s can be segmented into a space-separated sequence of one or more dictionary words.',
        examples: [{ input: 's = "leetcode", wordDict = ["leet","code"]', output: 'true', explanation: '"leetcode" can be segmented as "leet code".' }],
        constraints: ['1 <= s.length <= 300'],
        starterCode: {
            python: 'def wordBreak(s, wordDict):\n    pass',
            javascript: 'function wordBreak(s, wordDict) {\n    \n}',
            cpp: 'bool wordBreak(string s, vector<string>& wordDict) {\n    \n}'
        },
        aiPriority: 'High',
        aiReason: 'String DP is a major weak area for you',
        status: 'attempted',
        testCases: [
            { stdin: 'leetcode\nleet code', expectedOutput: 'true' },
            { stdin: 'applepenapple\napple pen', expectedOutput: 'true' },
            { stdin: 'catsandog\ncats dog sand and cat', expectedOutput: 'false' }
        ],
        wrapperCode: {
            python: `
import sys
lines = sys.stdin.read().strip().split('\\n')
s = lines[0]
wordDict = lines[1].split()
print('true' if wordBreak(s, wordDict) else 'false')
`
        }
    },
    {
        id: '14',
        title: 'Trapping Rain Water',
        difficulty: 'Hard',
        tags: ['Array', 'Two Pointers', 'Dynamic Programming', 'Stack'],
        acceptance: 58.7,
        description: 'Given n non-negative integers representing an elevation map where the width of each bar is 1, compute how much water it can trap after raining.',
        examples: [{ input: 'height = [0,1,0,2,1,0,1,3,2,1,2,1]', output: '6', explanation: '6 units of rain water are trapped.' }],
        constraints: ['n == height.length', '1 <= n <= 2 * 10^4'],
        starterCode: {
            python: 'def trap(height):\n    pass',
            javascript: 'function trap(height) {\n    \n}',
            cpp: 'int trap(vector<int>& height) {\n    \n}'
        },
        aiPriority: null,
        aiReason: '',
        status: 'unsolved',
        testCases: [
            { stdin: '0 1 0 2 1 0 1 3 2 1 2 1', expectedOutput: '6' },
            { stdin: '4 2 0 3 2 5', expectedOutput: '9' }
        ],
        wrapperCode: {
            python: `
import sys
height = list(map(int, sys.stdin.read().split()))
print(trap(height))
`
        }
    },
    {
        id: '15',
        title: 'Median of Two Sorted Arrays',
        difficulty: 'Hard',
        tags: ['Array', 'Binary Search', 'Divide and Conquer'],
        acceptance: 36.1,
        description: 'Given two sorted arrays nums1 and nums2 of size m and n respectively, return the median of the two sorted arrays.',
        examples: [{ input: 'nums1 = [1,3], nums2 = [2]', output: '2.0', explanation: 'merged = [1,2,3] and median is 2.' }],
        constraints: ['nums1.length == m', 'nums2.length == n'],
        starterCode: {
            python: 'def findMedianSortedArrays(nums1, nums2):\n    pass',
            javascript: 'function findMedianSortedArrays(nums1, nums2) {\n    \n}',
            cpp: 'double findMedianSortedArrays(vector<int>& nums1, vector<int>& nums2) {\n    \n}'
        },
        aiPriority: 'High',
        aiReason: 'Binary search edge cases are your Achilles heel',
        status: 'unsolved',
        testCases: [
            { stdin: '1 3\n2', expectedOutput: '2.0' },
            { stdin: '1 2\n3 4', expectedOutput: '2.5' }
        ],
        wrapperCode: {
            python: `
import sys
lines = sys.stdin.read().strip().split('\\n')
nums1 = list(map(int, lines[0].split()))
nums2 = list(map(int, lines[1].split()))
result = findMedianSortedArrays(nums1, nums2)
print(float(result))
`
        }
    },
    {
        id: '16',
        title: 'Serialize and Deserialize Binary Tree',
        difficulty: 'Hard',
        tags: ['String', 'Tree', 'DFS', 'BFS', 'Design'],
        acceptance: 54.7,
        description: 'Design an algorithm to serialize and deserialize a binary tree.',
        examples: [{ input: 'root = [1,2,3,null,null,4,5]', output: '[1,2,3,null,null,4,5]', explanation: 'Tree is serialized and deserialized correctly.' }],
        constraints: ['0 <= Number of nodes <= 10^4'],
        starterCode: {
            python: 'class Codec:\n    def serialize(self, root):\n        pass\n    def deserialize(self, data):\n        pass',
            javascript: 'class Codec {\n    serialize(root) {}\n    deserialize(data) {}\n}',
            cpp: 'class Codec {\npublic:\n    string serialize(TreeNode* root) {}\n    TreeNode* deserialize(string data) {}\n};'
        },
        aiPriority: null,
        aiReason: '',
        status: 'unsolved',
        testCases: [
            { stdin: '1 2 3 null null 4 5', expectedOutput: '1 2 3 null null 4 5' }
        ],
        wrapperCode: {
            python: `
import sys
from collections import deque
data = sys.stdin.read().strip().split()

class TreeNode:
    def __init__(self, val=0):
        self.val = val
        self.left = None
        self.right = None

# Build tree from level-order input
root = None
if data and data[0] != 'null':
    root = TreeNode(int(data[0]))
    q = deque([root])
    i = 1
    while q and i < len(data):
        node = q.popleft()
        if i < len(data) and data[i] != 'null':
            node.left = TreeNode(int(data[i]))
            q.append(node.left)
        i += 1
        if i < len(data) and data[i] != 'null':
            node.right = TreeNode(int(data[i]))
            q.append(node.right)
        i += 1

codec = Codec()
serial = codec.serialize(root)
deser = codec.deserialize(serial)

# Serialize back for comparison
out = codec.serialize(deser)
print(out)
`
        }
    },
    {
        id: '17',
        title: 'Minimum Window Substring',
        difficulty: 'Hard',
        tags: ['Hash Table', 'String', 'Sliding Window'],
        acceptance: 40.4,
        description: 'Given two strings s and t of lengths m and n respectively, return the minimum window substring of s such that every character in t is included in the window.',
        examples: [{ input: 's = "ADOBECODEBANC", t = "ABC"', output: '"BANC"', explanation: 'The minimum window substring is "BANC".' }],
        constraints: ['1 <= s.length, t.length <= 10^5'],
        starterCode: {
            python: 'def minWindow(s, t):\n    pass',
            javascript: 'function minWindow(s, t) {\n    \n}',
            cpp: 'string minWindow(string s, string t) {\n    \n}'
        },
        aiPriority: 'High',
        aiReason: 'Advanced sliding window: you struggle with shrinking the window',
        status: 'attempted',
        testCases: [
            { stdin: 'ADOBECODEBANC\nABC', expectedOutput: 'BANC' },
            { stdin: 'a\na', expectedOutput: 'a' },
            { stdin: 'a\naa', expectedOutput: '' }
        ],
        wrapperCode: {
            python: `
import sys
lines = sys.stdin.read().strip().split('\\n')
s = lines[0]
t = lines[1]
print(minWindow(s, t))
`
        }
    },
    {
        id: '18',
        title: 'Course Schedule',
        difficulty: 'Medium',
        tags: ['DFS', 'BFS', 'Graph', 'Topological Sort'],
        acceptance: 45.6,
        description: 'There are a total of numCourses courses you have to take. Some courses may have prerequisites. Determine if you can finish all courses.',
        examples: [{ input: 'numCourses = 2, prerequisites = [[1,0]]', output: 'true', explanation: 'You can take course 0 then course 1.' }],
        constraints: ['1 <= numCourses <= 2000'],
        starterCode: {
            python: 'def canFinish(numCourses, prerequisites):\n    pass',
            javascript: 'function canFinish(numCourses, prerequisites) {\n    \n}',
            cpp: 'bool canFinish(int numCourses, vector<vector<int>>& prerequisites) {\n    \n}'
        },
        aiPriority: null,
        aiReason: '',
        status: 'solved',
        testCases: [
            { stdin: '2\n1 0', expectedOutput: 'true' },
            { stdin: '2\n1 0\n0 1', expectedOutput: 'false' }
        ],
        wrapperCode: {
            python: `
import sys
lines = sys.stdin.read().strip().split('\\n')
numCourses = int(lines[0])
prereqs = [list(map(int, ln.split())) for ln in lines[1:] if ln.strip()]
print('true' if canFinish(numCourses, prereqs) else 'false')
`
        }
    },
    {
        id: '19',
        title: 'Implement Trie',
        difficulty: 'Medium',
        tags: ['Hash Table', 'String', 'Design', 'Trie'],
        acceptance: 62.0,
        description: 'A trie or prefix tree is a tree data structure used to efficiently store and retrieve keys in a dataset of strings.',
        examples: [{ input: 'Trie(), insert("apple"), search("apple")', output: 'true', explanation: 'apple was inserted and found.' }],
        constraints: ['1 <= word.length <= 2000'],
        starterCode: {
            python: 'class Trie:\n    def __init__(self):\n        pass\n\n    def insert(self, word):\n        pass\n\n    def search(self, word):\n        pass\n\n    def startsWith(self, prefix):\n        pass',
            javascript: 'class Trie {\n    constructor() {}\n    insert(word) {}\n    search(word) {}\n    startsWith(prefix) {}\n}',
            cpp: 'class Trie {\npublic:\n    Trie() {}\n    void insert(string word) {}\n    bool search(string word) {}\n    bool startsWith(string prefix) {}\n};'
        },
        aiPriority: 'Medium',
        aiReason: 'Data structure design needs more reps',
        status: 'unsolved',
        testCases: [
            { stdin: 'insert apple\nsearch apple\nsearch app\nstartsWith app\ninsert app\nsearch app', expectedOutput: 'true\nfalse\ntrue\ntrue' }
        ],
        wrapperCode: {
            python: `
import sys
lines = sys.stdin.read().strip().split('\\n')
trie = Trie()
for line in lines:
    parts = line.split()
    op, word = parts[0], parts[1]
    if op == 'insert':
        trie.insert(word)
    elif op == 'search':
        print('true' if trie.search(word) else 'false')
    elif op == 'startsWith':
        print('true' if trie.startsWith(word) else 'false')
`
        }
    },
    {
        id: '20',
        title: 'Maximum Subarray',
        difficulty: 'Medium',
        tags: ['Array', 'Divide and Conquer', 'Dynamic Programming'],
        acceptance: 50.0,
        description: 'Given an integer array nums, find the subarray with the largest sum, and return its sum.',
        examples: [{ input: 'nums = [-2,1,-3,4,-1,2,1,-5,4]', output: '6', explanation: 'The subarray [4,-1,2,1] has the largest sum 6.' }],
        constraints: ['1 <= nums.length <= 10^5'],
        starterCode: {
            python: 'def maxSubArray(nums):\n    pass',
            javascript: 'function maxSubArray(nums) {\n    \n}',
            cpp: 'int maxSubArray(vector<int>& nums) {\n    \n}'
        },
        aiPriority: null,
        aiReason: '',
        status: 'solved',
        testCases: [
            { stdin: '-2 1 -3 4 -1 2 1 -5 4', expectedOutput: '6' },
            { stdin: '1', expectedOutput: '1' },
            { stdin: '5 4 -1 7 8', expectedOutput: '23' }
        ],
        wrapperCode: {
            python: `
import sys
nums = list(map(int, sys.stdin.read().split()))
print(maxSubArray(nums))
`
        }
    }
];

function getProblemById(id) {
    return PROBLEMS.find(p => p.id === id) || null;
}

function getProblemsPublic() {
    // Strip test cases and wrapperCode from public list
    return PROBLEMS.map(({ testCases, wrapperCode, ...rest }) => rest);
}

function getProblemPublic(id) {
    const p = getProblemById(id);
    if (!p) return null;
    const { testCases, wrapperCode, ...rest } = p;
    return rest;
}

module.exports = { PROBLEMS, getProblemById, getProblemsPublic, getProblemPublic };
