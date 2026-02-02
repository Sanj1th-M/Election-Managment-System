/**
 * =====================================================
 * MODEL RESIDENTIAL POLYTECHNIC COLLEGE
 * Security Logging Middleware (OWASP A09)
 * =====================================================
 * Logs all 401 Unauthorized and 403 Forbidden attempts
 * with IP address, timestamp, and user agent
 * =====================================================
 */

const fs = require('fs');
const path = require('path');

/**
 * Security Event Logger
 * Intercepts 401/403 responses and logs them to daily files
 */
const logSecurityEvent = (req, res, next) => {
    const originalJson = res.json.bind(res);

    res.json = (body) => {
        // Intercept 401 Unauthorized and 403 Forbidden responses
        if (res.statusCode === 401 || res.statusCode === 403) {
            const timestamp = new Date().toISOString();
            const ip = req.ip;
            const method = req.method;
            const url = req.originalUrl;
            const status = res.statusCode;
            const userAgent = req.get('user-agent') || 'Unknown';

            const logMessage = `[${timestamp}] ${status} - IP: ${ip} - ${method} ${url} - UA: ${userAgent}\n`;

            // Ensure logs directory exists
            const logsDir = path.join(__dirname, '..', 'logs');
            if (!fs.existsSync(logsDir)) {
                fs.mkdirSync(logsDir, { recursive: true });
            }

            // Log to date-stamped file (YYYY-MM-DD format)
            const logFileName = `security-${new Date().toISOString().split('T')[0]}.log`;
            const logPath = path.join(logsDir, logFileName);

            // Async write (non-blocking)
            fs.appendFile(logPath, logMessage, (err) => {
                if (err && process.env.NODE_ENV === 'development') {
                    console.error('[SECURITY LOGGER] Failed to write log:', err);
                }
            });
        }

        return originalJson(body);
    };

    next();
};

module.exports = { logSecurityEvent };
