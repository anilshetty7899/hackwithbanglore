const express = require('express');
const router = express.Router();
const User = require('../../model/userModel');

// GET /api/v1/users/:id - get user profile
router.get('/:id', async (req, res) => {
    try {
        const user = await User.findById(req.params.id).select('-password');
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }
        res.json({
            id: user._id,
            _id: user._id,
            email: user.email,
            name: user.name,
            username: user.name,
            role: user.role,
        });
    } catch (err) {
        res.status(500).json({ message: 'Failed to fetch user' });
    }
});

module.exports = router;
