const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const sendEmail = require('../utils/sendEmail');

// The server now checks this token on every protected request, so it must outlive a normal editing session.
const TOKEN_EXPIRY = '7d';
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

exports.register = async (req, res) => {
    try {
        const { username, email, password } = req.body;

        if (typeof username !== 'string' || !username.trim() || username.length > 50) {
            return res.status(400).json({ message: 'Please enter a valid name' });
        }
        if (typeof email !== 'string' || !EMAIL_PATTERN.test(email)) {
            return res.status(400).json({ message: 'Please enter a valid email' });
        }
        if (typeof password !== 'string' || password.length < 8) {
            return res.status(400).json({ message: 'Password must be at least 8 characters' });
        }

        // Check if user exists
        let user = await User.findOne({ email });
        if (user) return res.status(400).json({ message: 'User already exists' });

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // Create user
        user = new User({ username, email, password: hashedPassword });
        await user.save();

        // Create token
        const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: TOKEN_EXPIRY });

        res.status(201).json({ token, user: { id: user._id, username, email, role: user.role } });
    } catch (err) {
        console.error('Auth error:', err);
        res.status(500).json({ message: 'Server Error' });
    }
};

exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;

        // Check user
        // Only accept plain strings, so objects like {"$ne": null} cannot be used to query MongoDB
        if (typeof email !== 'string' || typeof password !== 'string') {
            return res.status(400).json({ message: 'Invalid credentials' });
        }

        const user = await User.findOne({ email });
        // Accounts created with Google have no password
        if (!user || !user.password) return res.status(400).json({ message: 'Invalid credentials' });

        // Check password
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(400).json({ message: 'Invalid credentials' });

        // Create token
        const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: TOKEN_EXPIRY });

        res.json({ token, user: { id: user._id, username: user.username, email, role: user.role } });

        // Send login notification email
        try {
            await sendEmail({
                email: user.email,
                subject: 'Login Notification - Bharat Swaraj',
                message: `Hello ${user.username},\n\nYou have successfully logged in to your Bharat Swaraj account.\n\nIf this was not you, please contact support immediately.\n\nRegards,\nBharat Swaraj Team`,
                html: `<h3>Hello ${user.username},</h3><p>You have successfully logged in to your Bharat Swaraj account.</p><p>If this was not you, please contact support immediately.</p><p>Regards,<br>Bharat Swaraj Team</p>`
            });
        } catch (emailError) {
            console.error('Email send error:', emailError);
            // We don't want to fail the login if email fails, just log it
        }
    } catch (err) {
        console.error('Auth error:', err);
        res.status(500).json({ message: 'Server Error' });
    }
};

// Google OAuth callback
exports.googleCallback = async (req, res) => {
    try {
        // User is available in req.user from passport
        const user = req.user;

        // Determine client URL based on environment
        // Force HTTPS for production/Render
        const clientUrl = process.env.CLIENT_URL || ((process.env.NODE_ENV === 'production' || process.env.RENDER)
            ? 'https://www.bharatswarajweekly.com'
            : 'http://localhost:5173');

        // Create token
        const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: TOKEN_EXPIRY });

        // Redirect to frontend with token (use root URL to avoid SPA routing issues on Vercel)
        res.redirect(`${clientUrl}/?google_token=${token}&google_user=${encodeURIComponent(JSON.stringify({ id: user._id, username: user.username, email: user.email, role: user.role }))}`);

        // Send login notification email
        try {
            await sendEmail({
                email: user.email,
                subject: 'Login Notification - Bharat Swaraj',
                message: `Hello ${user.username},\n\nYou have successfully logged in to your Bharat Swaraj account via Google.\n\nIf this was not you, please contact support immediately.\n\nRegards,\nBharat Swaraj Team`,
                html: `<h3>Hello ${user.username},</h3><p>You have successfully logged in to your Bharat Swaraj account via Google.</p><p>If this was not you, please contact support immediately.</p><p>Regards,<br>Bharat Swaraj Team</p>`
            });
        } catch (emailError) {
            console.error('Email send error:', emailError);
        }
    } catch (err) {
        const clientUrl = process.env.CLIENT_URL || ((process.env.NODE_ENV === 'production' || process.env.RENDER)
            ? 'https://www.bharatswarajweekly.com'
            : 'http://localhost:5173');
        res.redirect(`${clientUrl}/login?error=Authentication failed`);
    }
};

