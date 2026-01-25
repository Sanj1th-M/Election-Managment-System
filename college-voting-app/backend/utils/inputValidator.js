/**
 * =====================================================
 * MODEL RESIDENTIAL POLYTECHNIC COLLEGE
 * Input Validation Utilities
 * =====================================================
 * High-security validation for all user inputs
 */

/**
 * Sanitize string input to prevent XSS
 * Removes HTML tags and dangerous characters
 */
const sanitizeString = (input) => {
    if (typeof input !== 'string') {
        return '';
    }

    // Remove HTML tags
    let sanitized = input.replace(/<[^>]*>/g, '');

    // Remove dangerous characters but keep common punctuation
    sanitized = sanitized.replace(/[<>]/g, '');

    // Trim whitespace
    sanitized = sanitized.trim();

    return sanitized;
};

/**
 * Validate and sanitize a string with length constraints
 */
const validateString = (value, fieldName, minLength = 1, maxLength = 100, pattern = null) => {
    if (!value || typeof value !== 'string') {
        return {
            isValid: false,
            error: `${fieldName} is required`
        };
    }

    const sanitized = sanitizeString(value);

    if (sanitized.length < minLength) {
        return {
            isValid: false,
            error: `${fieldName} must be at least ${minLength} characters`
        };
    }

    if (sanitized.length > maxLength) {
        return {
            isValid: false,
            error: `${fieldName} must not exceed ${maxLength} characters`
        };
    }

    if (pattern && !pattern.test(sanitized)) {
        return {
            isValid: false,
            error: `${fieldName} contains invalid characters`
        };
    }

    return {
        isValid: true,
        value: sanitized
    };
};

/**
 * Validate positive integer
 */
const validatePositiveInteger = (value, fieldName, min = 1, max = 1000) => {
    const num = parseInt(value, 10);

    if (isNaN(num)) {
        return {
            isValid: false,
            error: `${fieldName} must be a valid number`
        };
    }

    if (num < min) {
        return {
            isValid: false,
            error: `${fieldName} must be at least ${min}`
        };
    }

    if (num > max) {
        return {
            isValid: false,
            error: `${fieldName} must not exceed ${max}`
        };
    }

    return {
        isValid: true,
        value: num
    };
};

/**
 * Validate date
 */
const validateDate = (dateString, fieldName) => {
    if (!dateString) {
        return {
            isValid: false,
            error: `${fieldName} is required`
        };
    }

    const date = new Date(dateString);

    if (isNaN(date.getTime())) {
        return {
            isValid: false,
            error: `${fieldName} must be a valid date`
        };
    }

    return {
        isValid: true,
        value: date
    };
};

/**
 * Validate date range (end must be after start)
 */
const validateDateRange = (startDateStr, endDateStr) => {
    const startValidation = validateDate(startDateStr, 'Start date');
    if (!startValidation.isValid) {
        return startValidation;
    }

    const endValidation = validateDate(endDateStr, 'End date');
    if (!endValidation.isValid) {
        return endValidation;
    }

    const startDate = startValidation.value;
    const endDate = endValidation.value;

    if (endDate <= startDate) {
        return {
            isValid: false,
            error: 'End date must be after start date'
        };
    }

    return {
        isValid: true,
        startDate,
        endDate
    };
};

module.exports = {
    sanitizeString,
    validateString,
    validatePositiveInteger,
    validateDate,
    validateDateRange
};
