/**
 * =====================================================
 * MODEL RESIDENTIAL POLYTECHNIC COLLEGE
 * Utility Routes (Non-authenticated)
 * =====================================================
 * Public utility endpoints like initials generation
 * =====================================================
 */

const express = require('express');
const router = express.Router();
const { generateInitialsAvatar } = require('../utils/initialsGenerator');

/**
 * GET /api/utils/initials/:name
 * Generate SVG initials avatar for a given name
 * Public endpoint (no authentication required)
 */
router.get('/initials/:name', (req, res) => {
    try {
        const name = decodeURIComponent(req.params.name);
        const size = parseInt(req.query.size) || 100;

        // Validate size (between 50 and 500)
        const validatedSize = Math.min(Math.max(size, 50), 500);

        const svg = generateInitialsAvatar(name, validatedSize);

        // Set appropriate headers
        res.setHeader('Content-Type', 'image/svg+xml');
        res.setHeader('Cache-Control', 'public, max-age=86400'); // Cache for 1 day
        res.send(svg);
    } catch (error) {
        console.error('Initials generation error:', error);

        // Return a default avatar on error
        const defaultSvg = generateInitialsAvatar('?', 100);
        res.setHeader('Content-Type', 'image/svg+xml');
        res.send(defaultSvg);
    }
});

module.exports = router;
