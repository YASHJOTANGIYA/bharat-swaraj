const express = require('express');
const router = express.Router();
const multer = require('multer');
const { v2: cloudinary } = require('cloudinary');
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const dotenv = require('dotenv');
const { requireAdmin } = require('../middleware/auth');

dotenv.config();

// Configure Cloudinary
cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
});

// Configure Storage
const storage = new CloudinaryStorage({
    cloudinary: cloudinary,
    params: async (req, file) => {
        // Determine resource type based on mimetype
        const isPdf = file.mimetype === 'application/pdf';
        return {
            folder: 'bharat-swaraj-uploads',
            resource_type: 'auto', // Use auto so Cloudinary treats PDF as image-like for transformations
            public_id: file.originalname.split('.')[0] + '-' + Date.now(),
            // format: isPdf ? 'pdf' : undefined, // Let Cloudinary handle the format
        };
    }
});

// Only images, videos and PDFs (e-paper) may be uploaded
const isAllowedFile = (mimetype) =>
    mimetype.startsWith('image/') || mimetype.startsWith('video/') || mimetype === 'application/pdf';

const upload = multer({
    storage: storage,
    limits: { fileSize: 100 * 1024 * 1024 }, // 100 MB
    fileFilter: (req, file, cb) => {
        if (isAllowedFile(file.mimetype)) return cb(null, true);
        cb(new Error('Only image, video or PDF files are allowed'));
    }
});

// Runs multer and turns its errors (wrong type, too large) into a clear 400 response
const uploadSingle = (req, res, next) => {
    upload.single('image')(req, res, (err) => {
        if (err) return res.status(400).json({ message: err.message });
        next();
    });
};

// Upload endpoint (admin only)
router.post('/upload', requireAdmin, uploadSingle, (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: 'No file uploaded' });
        }

        // Cloudinary returns the URL in req.file.path
        res.json({ imageUrl: req.file.path });
    } catch (err) {
        console.error('Upload Error:', err);
        res.status(500).json({ message: 'Upload failed', error: err.message });
    }
});

module.exports = router;
