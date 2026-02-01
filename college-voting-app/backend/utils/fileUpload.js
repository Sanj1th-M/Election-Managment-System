/**
 * =====================================================
 * MODEL RESIDENTIAL POLYTECHNIC COLLEGE
 * Secure File Upload Handler (Base64 / Memory Storage)
 * =====================================================
 * Security Features:
 * - Magic number validation (buffer analysis)
 * - In-memory processing (no disk writes)
 * - File size limits
 * - Type restrictions (images only)
 * =====================================================
 */

const multer = require('multer');
const FileType = require('file-type');
const sharp = require('sharp');

// Configure storage (Memory only - for Serverless/PaaS compatibility)
const storage = multer.memoryStorage();

// File filter for initial validation
const fileFilter = (req, file, cb) => {
    // Check MIME type (first line of defense)
    const allowedMimes = ['image/jpeg', 'image/png', 'image/webp'];

    if (allowedMimes.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error('Invalid file type. Only JPEG, PNG, and WebP images are allowed.'));
    }
};

// Configure multer
const upload = multer({
    storage: storage,
    limits: {
        fileSize: parseInt(process.env.MAX_FILE_SIZE || 5242880), // 5MB default
    },
    fileFilter: fileFilter
});

/**
 * Validate file magic numbers (deeper security check)
 * Called after file is uploaded to memory to verify it's actually an image
 */
const validateFileType = async (buffer) => {
    try {
        const fileType = await FileType.fromBuffer(buffer);

        if (!fileType) {
            return false;
        }

        // Check magic numbers match allowed types
        const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
        return allowedTypes.includes(fileType.mime);
    } catch (error) {
        return false;
    }
};

/**
 * Middleware to validate uploaded file in memory
 */
const validateUpload = async (req, res, next) => {
    if (!req.file) {
        return next();
    }

    // Validate magic numbers from memory buffer
    const isValid = await validateFileType(req.file.buffer);

    if (!isValid) {
        return res.status(400).json({
            error: 'Invalid file format. File rejected.'
        });
    }

    next();
};

/**
 * Process uploaded image with Sharp
 * - Strip all EXIF metadata (privacy)
 * - Resize to max dimensions (performance/database size)
 * - Convert to WebP format (compression)
 * - Convert to Base64 string for DB storage
 */
const processImage = async (req, res, next) => {
    if (!req.file) {
        return next();
    }

    const maxSize = parseInt(process.env.MAX_IMAGE_SIZE || 800);

    try {
        // Process image with Sharp from buffer
        const processedBuffer = await sharp(req.file.buffer)
            .resize(maxSize, maxSize, {
                fit: 'inside', // Maintain aspect ratio
                withoutEnlargement: true // Don't upscale smaller images
            })
            .webp({ quality: 80 }) // Convert to WebP with good compression
            .toBuffer();

        // Convert to Base64 Data URI
        const base64String = `data:image/webp;base64,${processedBuffer.toString('base64')}`;

        // Attach to request object for controller to use
        req.file.base64 = base64String;

        // Clear raw buffer to free memory
        req.file.buffer = null;

        next();
    } catch (error) {
        console.error('[IMAGE PROCESSING ERROR]', error.message);
        return res.status(500).json({
            error: 'Failed to process image. Please try again.'
        });
    }
};

/**
 * No-op helper for backward compatibility/refactoring ease
 */
const deleteFile = async (filename) => {
    // No file to delete in DB storage mode
    return Promise.resolve();
};

module.exports = {
    upload,
    validateUpload,
    processImage,
    deleteFile
};
