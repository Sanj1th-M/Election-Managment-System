/**
 * =====================================================
 * MODEL RESIDENTIAL POLYTECHNIC COLLEGE
 * Centralized Environment Configuration
 * =====================================================
 * This file validates and exports all environment variables
 * used in the frontend application.
 * 
 * CRITICAL: All environment variables must be defined in .env
 * No fallback values are provided to enforce explicit configuration.
 */

/**
 * Validates that a required environment variable is set
 * @param {string} value - The environment variable value
 * @param {string} name - The environment variable name
 * @returns {string} The validated value
 * @throws {Error} If the value is undefined or empty
 */
function validateEnvVar(value, name) {
    if (!value || value.trim() === '') {
        const errorMessage = `
╔════════════════════════════════════════════════════════════╗
║  CRITICAL SECURITY ERROR - MISSING ENVIRONMENT VARIABLE    ║
╚════════════════════════════════════════════════════════════╝

❌ Missing required environment variable: ${name}

🔧 To fix this:
   1. Copy frontend/.env.example to frontend/.env
   2. Set ${name} in your .env file
   3. Restart the development server

⚠️  SECURITY WARNING:
   This application requires explicit configuration of all
   sensitive values. No default fallbacks are provided.

For more information, see SECURITY.md
        `.trim();

        console.error(errorMessage);
        throw new Error(`Missing required environment variable: ${name}`);
    }
    return value;
}

// =====================================================
// Environment Variables
// =====================================================

/**
 * Admin route path (must match backend ADMIN_ROUTE)
 * This is a security-critical value that should be kept secret
 */
export const ADMIN_ROUTE = validateEnvVar(
    import.meta.env.VITE_ADMIN_ROUTE,
    'VITE_ADMIN_ROUTE'
);

/**
 * API Base URL (optional, uses proxy by default)
 */
export const API_URL = import.meta.env.VITE_API_URL || '';

// =====================================================
// Environment Info
// =====================================================

/**
 * Current environment (development/production)
 */
export const IS_DEV = import.meta.env.DEV;
export const IS_PROD = import.meta.env.PROD;

/**
 * Log configuration status in development
 */
if (IS_DEV) {
    console.log('✓ Environment configuration loaded successfully');
    console.log(`  - Mode: ${IS_PROD ? 'Production' : 'Development'}`);
    console.log(`  - Admin Route: [CONFIGURED]`);
    if (API_URL) {
        console.log(`  - API URL: ${API_URL}`);
    }
}
