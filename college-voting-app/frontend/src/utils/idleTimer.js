/**
 * =====================================================
 * MODEL RESIDENTIAL POLYTECHNIC COLLEGE
 * Idle Timer Hook (15-minute timeout)
 * =====================================================
 */

import { useEffect, useRef, useCallback } from 'react';

const IDLE_TIMEOUT = 15 * 60 * 1000; // 15 minutes in milliseconds

/**
 * Custom hook to detect user inactivity
 * @param {Function} onIdle - Callback function when user is idle
 */
export const useIdleTimer = (onIdle) => {
    const timeoutRef = useRef(null);

    const resetTimer = useCallback(() => {
        // Clear existing timeout
        if (timeoutRef.current) {
            clearTimeout(timeoutRef.current);
        }

        // Set new timeout
        timeoutRef.current = setTimeout(() => {
            onIdle();
        }, IDLE_TIMEOUT);
    }, [onIdle]);

    useEffect(() => {
        // Events that indicate user activity
        const events = [
            'mousedown',
            'mousemove',
            'keypress',
            'scroll',
            'touchstart',
            'click'
        ];

        // Attach event listeners
        events.forEach((event) => {
            document.addEventListener(event, resetTimer, true);
        });

        // Start timer
        resetTimer();

        // Cleanup
        return () => {
            events.forEach((event) => {
                document.removeEventListener(event, resetTimer, true);
            });

            if (timeoutRef.current) {
                clearTimeout(timeoutRef.current);
            }
        };
    }, [resetTimer]);
};
