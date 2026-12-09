const express = require('express');
const router = express.Router();
const Comment = require('../models/Comment');
const { protect, requireAdmin } = require('../middleware/auth');
const { isObjectId } = require('../utils/safeQuery');

const MAX_COMMENT_LENGTH = 2000;

// Get comments for a news article
router.get('/:newsId', async (req, res) => {
    try {
        if (!isObjectId(req.params.newsId)) return res.json([]);
        const comments = await Comment.find({ newsId: req.params.newsId }).sort({ createdAt: -1 });
        res.json(comments);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Get ALL comments (for admin)
router.get('/', requireAdmin, async (req, res) => {
    try {
        const comments = await Comment.find().sort({ createdAt: -1 }).populate('newsId', 'title');
        res.json(comments);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Add a new comment (logged-in users). The author comes from the login token,
// not from the request body, so nobody can post in someone else's name.
router.post('/', protect, async (req, res) => {
    const content = typeof req.body.content === 'string' ? req.body.content.trim() : '';
    if (!content) return res.status(400).json({ message: 'Comment cannot be empty' });
    if (content.length > MAX_COMMENT_LENGTH) {
        return res.status(400).json({ message: `Comment is too long (max ${MAX_COMMENT_LENGTH} characters)` });
    }
    if (!isObjectId(req.body.newsId)) return res.status(400).json({ message: 'Invalid article' });

    const comment = new Comment({
        newsId: req.body.newsId,
        userId: req.user._id,
        username: req.user.username,
        content
    });

    try {
        const newComment = await comment.save();
        res.status(201).json(newComment);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// Delete a comment (its author or an admin)
router.delete('/:id', protect, async (req, res) => {
    try {
        if (!isObjectId(req.params.id)) return res.status(404).json({ message: 'Comment not found' });
        const comment = await Comment.findById(req.params.id);
        if (!comment) return res.status(404).json({ message: 'Comment not found' });

        const isOwner = String(comment.userId) === String(req.user._id);
        if (!isOwner && req.user.role !== 'admin') {
            return res.status(403).json({ message: 'You can only delete your own comments' });
        }

        await comment.deleteOne();
        res.json({ message: 'Comment deleted' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
