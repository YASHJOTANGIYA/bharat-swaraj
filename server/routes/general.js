const express = require('express');
const router = express.Router();
const Subscriber = require('../models/Subscriber');
const Notification = require('../models/Notification');
const { requireAdmin } = require('../middleware/auth');
const { isObjectId } = require('../utils/safeQuery');

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Subscribe to newsletter
router.post('/subscribe', async (req, res) => {
    try {
        const email = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : '';
        if (!EMAIL_PATTERN.test(email) || email.length > 254) {
            return res.status(400).json({ message: 'Please enter a valid email address.' });
        }

        // Check if already subscribed
        const existingSubscriber = await Subscriber.findOne({ email });
        if (existingSubscriber) {
            return res.status(400).json({ message: 'This email is already subscribed.' });
        }

        const newSubscriber = new Subscriber({ email });
        await newSubscriber.save();

        res.status(201).json({ message: 'Thank you for subscribing! You will be notified when new content is added.' });
    } catch (err) {
        res.status(500).json({ message: 'Subscription failed. Please try again later.' });
    }
});

// Get all subscribers (Admin)
router.get('/subscribers', requireAdmin, async (req, res) => {
    try {
        const subscribers = await Subscriber.find().sort({ subscribedAt: -1 });
        res.json(subscribers);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Delete a subscriber (Admin)
router.delete('/subscribers/:id', requireAdmin, async (req, res) => {
    try {
        if (!isObjectId(req.params.id)) return res.status(404).json({ message: 'Subscriber not found' });
        await Subscriber.findByIdAndDelete(req.params.id);
        res.json({ message: 'Subscriber removed' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Get all notifications
router.get('/notifications', async (req, res) => {
    try {
        const notifications = await Notification.find().sort({ createdAt: -1 }).limit(10);
        res.json(notifications);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Create a notification (Internal use when adding news/econtent)
router.post('/notifications', requireAdmin, async (req, res) => {
    try {
        const { message, type, link } = req.body;
        const newNotification = new Notification({ message, type, link });
        await newNotification.save();
        res.status(201).json(newNotification);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

const axios = require('axios');

// In-memory cache for Gold & Silver rates (30 minutes)
// Starts empty: never serve made-up prices as if they were live
let cachedGoldRate = null;
let lastGoldRateFetch = 0;
const GOLD_RATE_CACHE_MS = 30 * 60 * 1000; // 30 minutes

// Get Live Gold Rate
router.get('/gold-rate', async (req, res) => {
    const now = Date.now();
    // Return cached rate if fresh
    if (now - lastGoldRateFetch < GOLD_RATE_CACHE_MS) {
        if (cachedGoldRate) return res.json({ ...cachedGoldRate, cached: true });
        return res.status(503).json({ message: 'Gold rate unavailable' });
    }

    try {
        // Fetch from a public data source (GoldPrice.org)
        const response = await axios.get('https://data-asg.goldprice.org/dbXRates/INR', {
            headers: {
                'User-Agent': 'Mozilla/5.0'
            },
            timeout: 5000 // 5s timeout to prevent hanging
        });

        if (response.data && response.data.items && response.data.items.length > 0) {
            const data = response.data.items[0];
            const goldOunce = data.xauPrice;
            const silverOunce = data.xagPrice;

            // Conversion: 1 Troy Ounce = 31.1034768 grams
            const gold10g = (goldOunce / 31.1034768) * 10;
            const silver1kg = (silverOunce / 31.1034768) * 1000;

            cachedGoldRate = {
                gold24k: gold10g,
                gold22k: gold10g * 0.916, // 22K is 91.6% purity
                silver1kg: silver1kg,
                currency: 'INR',
                timestamp: new Date()
            };
            lastGoldRateFetch = now;

            return res.json(cachedGoldRate);
        } else {
            throw new Error('Invalid data format');
        }
    } catch (err) {
        console.error('Gold Rate Fetch Error:', err.message);
        lastGoldRateFetch = now; // prevent hammering external API on repeated failures
        // Serve the last real rate (with its own timestamp), or nothing
        if (cachedGoldRate) return res.json({ ...cachedGoldRate, isFallback: true });
        return res.status(503).json({ message: 'Gold rate unavailable' });
    }
});

module.exports = router;
