/**
 * =====================================================
 * MODEL RESIDENTIAL POLYTECHNIC COLLEGE
 * Protected Route Component
 * =====================================================
 * Ensures routes require authentication before access
 * Redirects unauthenticated users to login page
 */

import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import api from '../utils/api';
import { motion } from 'framer-motion';

const ProtectedRoute = ({ children }) => {
    const [isAuthenticated, setIsAuthenticated] = useState(null); // null = checking, true/false = result
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        checkAuth();
    }, []);

    const checkAuth = async () => {
        try {
            // Call status endpoint to verify authentication
            await api.get('/voter/status');
            setIsAuthenticated(true);
        } catch (error) {
            // If 401 or any error, user is not authenticated
            setIsAuthenticated(false);
        } finally {
            setIsLoading(false);
        }
    };

    // Show loading state while checking authentication
    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-center"
                >
                    <div className="spinner border-white/20 border-t-white w-12 h-12 mx-auto mb-4"></div>
                    <p className="text-zinc-400">Verifying access...</p>
                </motion.div>
            </div>
        );
    }

    // If not authenticated, redirect to login
    if (!isAuthenticated) {
        return <Navigate to="/" replace />;
    }

    // If authenticated, render the protected content
    return children;
};

export default ProtectedRoute;
