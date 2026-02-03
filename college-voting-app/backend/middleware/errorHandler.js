/**
 * =====================================================
 * MODEL RESIDENTIAL POLYTECHNIC COLLEGE
 * Centralized Error Handler Middleware
 * =====================================================
 */

/**
 * Global Error Handler
 * Sanitizes errors before sending to client
 * Hides stack traces in production
 */
const errorHandler = (err, req, res, _next) => {
    // Log error for debugging (only in development)
    if (process.env.NODE_ENV !== 'production') {
        console.error('Error:', err);
    }

    // Default error status and message
    const statusCode = err.statusCode || 500;
    const message = err.message || 'Internal server error';

    // Response object
    const response = {
        error: message
    };

    // Include stack trace only in development
    if (process.env.NODE_ENV !== 'production') {
        response.stack = err.stack;
    }

    res.status(statusCode).json(response);
};

/**
 * 404 Not Found Handler
 */
const notFoundHandler = (req, res) => {
    res.status(404).json({
        error: 'Resource not found'
    });
};

/**
 * Async Error Wrapper
 * Wraps async route handlers to catch errors
 */
const asyncHandler = (fn) => (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
};

module.exports = {
    errorHandler,
    notFoundHandler,
    asyncHandler
};
