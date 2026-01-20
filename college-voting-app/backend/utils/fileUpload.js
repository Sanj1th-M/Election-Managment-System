/**
 * =====================================================
 * MODEL RESIDENTIAL POLYTECHNIC COLLEGE
 * Secure File Upload Handler
 * =====================================================
 * Security Features:
 * - Magic number validation (not just extension)
 * - UUID file renaming
 * - File size limits
 * - Type restrictions (images only)
 * =====================================================
 */

const multer = require('multer');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const FileType = require('file-type');
const fs = require('fs').promises;

// File upload directory
const UPLOAD_DIR = path.join(__dirname, '../uploads');

// Configure storage
const storage = multer.diskStorage({
    destination: async (req, file, cb) => {
        // Ensure upload directory exists
        try {
            await fs.mkdir(UPLOAD_DIR, { recursive: true });
            cb(null, UPLOAD_DIR);
        } catch (error) {
            cb(error);
        }
    },
    filename: (req, file, cb) => {
        // Generate UUID filename with original extension
        const ext = path.extname(file.originalname);
        const filename = `${uuidv4()}${ext}`;
        cb(null, filename);
    }
});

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
 * Called after file is uploaded to verify it's actually an image
 */
const validateFileType = async (filePath) => {
    try {
        const fileType = await FileType.fromFile(filePath);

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
 * Middleware to validate uploaded file after multer processes it
 */
const validateUpload = async (req, res, next) => {
    if (!req.file) {
        return next();
    }

    const filePath = req.file.path;

    // Validate magic numbers
    const isValid = await validateFileType(filePath);

    if (!isValid) {
        // Delete invalid file
        try {
            await fs.unlink(filePath);
        } catch (err) {
            console.error('Failed to delete invalid file:', err);
        }

        return res.status(400).json({
            error: 'Invalid file format. File rejected.'
        });
    }

    next();
};

/**
 * Delete uploaded file (cleanup on error)
 */
const deleteFile = async (filename) => {
    try {
        const filePath = path.join(UPLOAD_DIR, filename);
        await fs.unlink(filePath);
    } catch (error) {
        console.error('Failed to delete file:', error);
    }
};

module.exports = {
    upload,
    validateUpload,
    deleteFile
};
