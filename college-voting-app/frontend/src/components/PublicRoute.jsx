/**
 * =====================================================
 * MODEL RESIDENTIAL POLYTECHNIC COLLEGE
 * Public Route Component
 * =====================================================
 * Redirects authenticated users to voter dashboard
 * Allows unauthenticated users to access public pages (e.g., login)
 */

import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import api from '../utils/api';
import { motion } from 'framer-motion';

const PublicRoute = ({ children }) => {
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
                    <p className="text-zinc-400">Loading...</p>
                </motion.div>
            </div>
        );
    }

    // If authenticated, redirect to voter dashboard
    if (isAuthenticated) {
        return <Navigate to="/voter-dashboard" replace />;
    }

    // If not authenticated, render the public content (login page)
    return children;
};

export default PublicRoute;
