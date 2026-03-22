const jwt = require('jsonwebtoken');
const { JWT_SECRET } = require('../config/config');

const attachUser = (req, res, next) => {
    try {
        const token = req.header('Authorization')?.replace('Bearer ', '');

        if (token) {
            const decoded = jwt.verify(token, JWT_SECRET);
            const userData = decoded.userData || decoded;
            // Normalize so both req.user._id and req.user.id always work
            req.user = {
                ...userData,
                _id: userData._id || userData.id,
                id: userData._id || userData.id,
            };
        } else {
            req.user = null;
        }
    } catch (err) {
        req.user = null; // invalid token → don't break request
    }

    next();
};

module.exports = attachUser;