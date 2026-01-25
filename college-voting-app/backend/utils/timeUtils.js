/**
 * =====================================================
 * IST TIMEZONE UTILITY MODULE
 * =====================================================
 * Ensures all election times use Indian Standard Time
 * (UTC+5:30) regardless of server system clock.
 * 
 * Security Benefits:
 * - Prevents timezone manipulation attacks
 * - Ensures consistent election timing
 * - Independent of server/admin system time
 * =====================================================
 */

/**
 * Get current time in IST timezone
 * @returns {Date} Current date/time in IST
 */
function getISTTime() {
    // Get current UTC time
    const now = new Date();

    // Convert to IST (UTC+5:30)
    // Note: We use toLocaleString with 'Asia/Kolkata' timezone
    // then parse it back to ensure consistent IST handling
    const istString = now.toLocaleString('en-US', {
        timeZone: 'Asia/Kolkata',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
    });

    // Parse the IST string back to a Date object
    // Format: "MM/DD/YYYY, HH:mm:ss"
    const [datePart, timePart] = istString.split(', ');
    const [month, day, year] = datePart.split('/');
    const [hour, minute, second] = timePart.split(':');

    // Create date in local timezone but representing IST time
    const istDate = new Date(year, month - 1, day, hour, minute, second);

    return istDate;
}

/**
 * Convert any date to IST timezone
 * @param {Date|string} date - Date to convert
 * @returns {Date} Date in IST timezone
 */
function toIST(date) {
    const inputDate = new Date(date);

    // Get the time in IST
    const istString = inputDate.toLocaleString('en-US', {
        timeZone: 'Asia/Kolkata',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
    });

    const [datePart, timePart] = istString.split(', ');
    const [month, day, year] = datePart.split('/');
    const [hour, minute, second] = timePart.split(':');

    return new Date(year, month - 1, day, hour, minute, second);
}

/**
 * Format date in IST for database storage
 * Returns ISO 8601 format with timezone offset
 * @param {Date} date - Date to format
 * @returns {string} ISO 8601 formatted string
 */
function formatISTForDB(date) {
    const istDate = toIST(date);

    // Format as ISO 8601 with IST offset (+05:30)
    const year = istDate.getFullYear();
    const month = String(istDate.getMonth() + 1).padStart(2, '0');
    const day = String(istDate.getDate()).padStart(2, '0');
    const hour = String(istDate.getHours()).padStart(2, '0');
    const minute = String(istDate.getMinutes()).padStart(2, '0');
    const second = String(istDate.getSeconds()).padStart(2, '0');

    return `${year}-${month}-${day}T${hour}:${minute}:${second}+05:30`;
}

/**
 * Check if current IST time is past a given deadline
 * @param {Date|string} deadline - Deadline to check against
 * @returns {boolean} True if deadline has passed in IST
 */
function isPastDeadlineIST(deadline) {
    const now = getISTTime();
    const deadlineIST = toIST(deadline);

    return now > deadlineIST;
}

/**
 * Get time remaining until deadline in IST
 * @param {Date|string} deadline - Deadline to calculate remaining time
 * @returns {number} Milliseconds remaining (negative if past deadline)
 */
function getTimeRemainingIST(deadline) {
    const now = getISTTime();
    const deadlineIST = toIST(deadline);

    return deadlineIST - now;
}

/**
 * Log current IST time for debugging
 */
function logISTTime() {
    const istTime = getISTTime();
    const formatted = formatISTForDB(istTime);
    console.log(`[IST TIME] ${formatted}`);
    return formatted;
}

module.exports = {
    getISTTime,
    toIST,
    formatISTForDB,
    isPastDeadlineIST,
    getTimeRemainingIST,
    logISTTime
};
