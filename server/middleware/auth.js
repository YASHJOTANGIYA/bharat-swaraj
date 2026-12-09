const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Random key generated per server process. Used only by the in-process
// scheduler to call protected endpoints on localhost; never leaves the server.
const INTERNAL_KEY = crypto.randomBytes(32).toString('hex');

const isInternalRequest = (req) => {
    const key = req.get('x-internal-key');
    if (!key || key.length !== INTERNAL_KEY.length) return false;
    return crypto.timingSafeEqual(Buffer.from(key), Buffer.from(INTERNAL_KEY));
};

// Requires a valid "Authorization: Bearer <token>" header.
// Loads the user from the database so a deleted user or a changed role takes effect immediately.
const protect = async (req, res, next) => {
    const header = req.get('authorization') || '';
    const [scheme, token] = header.split(' ');

    if (scheme !== 'Bearer' || !token) {
        return res.status(401).json({ message: 'Login required' });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await User.findById(decoded.id).select('-password').lean();
        if (!user) {
            return res.status(401).json({ message: 'User no longer exists' });
        }
        req.user = user;
        next();
    } catch (err) {
        return res.status(401).json({ message: 'Session expired, please login again' });
    }
};

// Must be used after `protect`.
const adminOnly = (req, res, next) => {
    if (req.user?.role !== 'admin') {
        return res.status(403).json({ message: 'Admin access required' });
    }
    next();
};

// For endpoints the scheduler calls itself (YouTube sync): allow the internal key, else require an admin.
const adminOrInternal = (req, res, next) => {
    if (isInternalRequest(req)) return next();
    return protect(req, res, () => adminOnly(req, res, next));
};

const requireAdmin = [protect, adminOnly];

module.exports = { protect, adminOnly, requireAdmin, adminOrInternal, INTERNAL_KEY };
