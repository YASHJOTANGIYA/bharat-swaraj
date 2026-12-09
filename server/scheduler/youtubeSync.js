const cron = require('node-cron');
const axios = require('axios');
const { INTERNAL_KEY } = require('../middleware/auth');

// The sync endpoint is protected, so the scheduler calls it with the server's own internal key.
// It also uses the real PORT (Render does not always run on 5000).
const runSync = () => axios.post(
    `http://localhost:${process.env.PORT || 5000}/api/youtube/sync-youtube`,
    {},
    { headers: { 'x-internal-key': INTERNAL_KEY } }
);

// Schedule YouTube sync to run every 24 hours at 2:00 AM
const scheduleYouTubeSync = () => {
    // Run every day at 2:00 AM
    cron.schedule('0 2 * * *', async () => {
        console.log('🔄 Running scheduled YouTube sync...');

        try {
            const response = await runSync();
            console.log('✅ YouTube sync completed:', response.data);
        } catch (error) {
            console.error('❌ YouTube sync failed:', error.message);
        }
    });

    console.log('⏰ YouTube auto-sync scheduled: Every day at 2:00 AM');

    // Run sync immediately on server start
    setTimeout(async () => {
        console.log('🚀 Running initial YouTube sync...');
        try {
            const response = await runSync();
            console.log('✅ Initial sync completed:', response.data);
        } catch (error) {
            console.error('❌ Initial sync failed:', error.message);
        }
    }, 5000); // Wait 5 seconds after server starts
};

module.exports = { scheduleYouTubeSync };
