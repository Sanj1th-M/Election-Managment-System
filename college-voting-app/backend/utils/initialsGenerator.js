/**
 * =====================================================
 * MODEL RESIDENTIAL POLYTECHNIC COLLEGE
 * Local SVG Initials Generator
 * =====================================================
 * Replaces external Dicebear API with self-hosted solution
 * Generates deterministic, colorful SVG avatars
 * =====================================================
 */

/**
 * Generate deterministic color from string (same name = same color)
 */
const stringToColor = (str) => {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
        hash = str.charCodeAt(i) + ((hash << 5) - hash);
    }

    // Generate vibrant colors with good contrast
    const hue = Math.abs(hash % 360);
    const saturation = 65 + (Math.abs(hash) % 20); // 65-85%
    const lightness = 45 + (Math.abs(hash >> 8) % 15); // 45-60%

    return `hsl(${hue}, ${saturation}%, ${lightness}%)`;
};

/**
 * Extract initials from name (1-2 characters)
 */
const getInitials = (name) => {
    if (!name || typeof name !== 'string') {
        return '?';
    }

    const cleaned = name.trim().toUpperCase();
    const words = cleaned.split(/\s+/).filter(w => w.length > 0);

    if (words.length === 0) {
        return '?';
    }

    if (words.length === 1) {
        // Single word: take first 2 characters
        return cleaned.substring(0, 2);
    }

    // Multiple words: take first letter of first two words
    return words[0][0] + words[1][0];
};

/**
 * Generate SVG initials avatar
 */
const generateInitialsAvatar = (name, size = 100) => {
    const initials = getInitials(name);
    const bgColor = stringToColor(name || 'default');

    // Calculate font size based on container size
    const fontSize = size * 0.4;

    const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" xmlns="http://www.w3.org/2000/svg">
    <rect width="${size}" height="${size}" fill="${bgColor}" rx="${size * 0.1}"/>
    <text
        x="50%"
        y="50%"
        text-anchor="middle"
        dominant-baseline="central"
        fill="#ffffff"
        font-size="${fontSize}"
        font-weight="600"
        font-family="system-ui, -apple-system, sans-serif"
    >${initials}</text>
</svg>`;

    return svg;
};

module.exports = {
    generateInitialsAvatar,
    getInitials,
    stringToColor
};
