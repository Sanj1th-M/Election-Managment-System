/**
 * =====================================================
 * MODEL RESIDENTIAL POLYTECHNIC COLLEGE
 * Production Error Handler Middleware
 * =====================================================
 * Provides secure error handling for production environments
 * by hiding sensitive implementation details and stack traces
 * =====================================================
 */

/**
 * Production Error Handler
 * 
 * In production:
 * - Hides stack traces from clients
 * - Returns generic error messages
 * - Logs full errors server-side for debugging
 * - Prevents information leakage
 * 
 * In development:
 * - Returns detailed error information
 * - Includes stack traces for debugging
 */
const productionErrorHandler = (err, req, res, _next) => {
    // Log the full error server-side (always)
    console.error('Error occurred:', {
        timestamp: new Date().toISOString(),
        method: req.method,
        path: req.path,
        ip: req.ip,
        error: {
            message: err.message,
            stack: err.stack,
            code: err.code
        }
    });

    // Determine if we're in production
    const isProduction = process.env.NODE_ENV === 'production';

    const statusCode = err.statusCode || err.status || 500;

    // Production: Hide implementation details
    if (isProduction) {
        // For security, only expose minimal information
        const safeError = {
            error: statusCode === 404
                ? 'Resource not found'
                : 'Internal server error',
            status: statusCode,
            details: null, // Explicitly set details to null unless whitelisted
            stack: null    // Explicitly set stack to null
        };

        // For certain error types, we can safely provide more context
        if (err.name === 'ValidationError') {
            safeError.error = 'Validation failed';
            safeError.details = 'Invalid input data provided';
        } else if (err.name === 'UnauthorizedError' || statusCode === 401) {
            safeError.error = 'Authentication required';
        } else if (err.name === 'ForbiddenError' || statusCode === 403) {
            safeError.error = 'Access denied';
        } else if (statusCode === 429) {
            safeError.error = 'Too many requests';
            safeError.details = 'Please try again later';
        }

        return res.status(statusCode).json(safeError);
    }

    // Development: Provide detailed error information
    res.status(statusCode).json({
        error: err.message || 'Internal server error',
        status: statusCode,
        stack: err.stack,
        code: err.code,
        details: err.details || null,
        // Include request info for debugging
        request: {
            method: req.method,
            path: req.path,
            query: req.query,
            body: req.body
        }
    });
};

/**
 * 404 Not Found Handler
 * Called when no route matches the request
 */
const notFoundHandler = (req, res, next) => {
    const error = new Error('Route not found');
    error.statusCode = 404;
    next(error);
};

/**
 * Async Error Wrapper
 * Wraps async route handlers to catch rejected promises
 * 
 * Usage:
 * router.get('/path', asyncHandler(async (req, res) => {
 *     const data = await someAsyncOperation();
 *     res.json(data);
 * }));
 */
const asyncHandler = (fn) => {
    return (req, res, next) => {
        Promise.resolve(fn(req, res, next)).catch(next);
    };
};

module.exports = {
    productionErrorHandler,
    notFoundHandler,
    asyncHandler
};
