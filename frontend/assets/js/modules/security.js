
/**
 * Security Module
 * Provides helper functions for input sanitization and validation
 */

/**
 * Escapes HTML characters to prevent XSS
 * @param {string} str 
 * @returns {string} Encoded string
 */
export function escapeHTML(str) {
    if (!str) return '';
    return str.replace(/[&<>'"]/g,
        tag => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            "'": '&#39;',
            '"': '&quot;'
        }[tag])
    );
}

/**
 * Validates an email address format
 * @param {string} email 
 * @returns {boolean}
 */
export function validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
}

/**
 * Sanitizes a generic object preventing XSS in values
 * @param {Object} obj 
 * @returns {Object} Sanitized object
 */
export function sanitizeObject(obj) {
    const clean = {};
    for (const key in obj) {
        if (typeof obj[key] === 'string') {
            clean[key] = escapeHTML(obj[key]);
        } else {
            clean[key] = obj[key];
        }
    }
    return clean;
}
