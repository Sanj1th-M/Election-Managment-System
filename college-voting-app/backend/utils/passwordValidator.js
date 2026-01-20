/**
 * =====================================================
 * MODEL RESIDENTIAL POLYTECHNIC COLLEGE
 * Password Validator Utility
 * =====================================================
 */

/**
 * Validates a password against complexity rules:
 * - At least 8 characters long.
 * - Contains at least one uppercase letter.
 * - Contains at least one lowercase letter.
 * - Contains at least one number.
 * - Contains at least one special character (!@#$%^&*).
 * 
 * @param {string} password - The password to validate
 * @returns {Object} { isValid: boolean, message: string }
 */
const validatePassword = (password) => {
    const rules = [
        { regex: /.{8,}/, message: 'At least 8 characters long' },
        { regex: /[A-Z]/, message: 'At least one uppercase letter' },
        { regex: /[a-z]/, message: 'At least one lowercase letter' },
        { regex: /[0-9]/, message: 'At least one number' },
        { regex: /[!@#$%^&*]/, message: 'At least one special character (!@#$%^&*)' }
    ];

    const missingRules = rules
        .filter(rule => !rule.regex.test(password))
        .map(rule => rule.message);

    if (missingRules.length > 0) {
        return {
            isValid: false,
            message: `Password is too weak. Missing: ${missingRules.join(', ')}.`
        };
    }

    return {
        isValid: true,
        message: 'Password meets complexity requirements.'
    };
};

module.exports = { validatePassword };
