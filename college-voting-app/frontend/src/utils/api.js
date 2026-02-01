/**
 * =====================================================
 * MODEL RESIDENTIAL POLYTECHNIC COLLEGE
 * Axios API Instance with Interceptors
 * =====================================================
 */

import axios from 'axios';

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || '/api',
    withCredentials: true, // Include cookies in requests
    headers: {
        'Content-Type': 'application/json'
    }
});

// Response interceptor for 401 errors (auto-redirect)
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response && error.response.status === 401) {
            // Only redirect if this is NOT the initial status check
            // The /voter/status endpoint is expected to return 401 for non-logged-in users
            const url = error.config?.url || '';
            const isStatusCheck = url.includes('/voter/status');
            const isPasswordReset = url.includes('/voter/reset-password');

            if (!isStatusCheck && !isPasswordReset) {
                // Redirect to homepage on unauthorized for protected routes
                window.location.href = '/';
            }
        }
        return Promise.reject(error);
    }
);

export default api;
