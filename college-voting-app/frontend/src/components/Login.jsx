/**
 * =====================================================
 * MODEL RESIDENTIAL POLYTECHNIC COLLEGE
 * Student Login & Dashboard Page (Route: /)
 * =====================================================
 */

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import api from '../utils/api';

const Login = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        registration_number: '',
        password: ''
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [voterStatus, setVoterStatus] = useState(null);
    const [checkingStatus, setCheckingStatus] = useState(false);

    // Check if voter is already logged in
    useEffect(() => {
        checkLoginStatus();
    }, []);

    // Redirect if already logged in
    useEffect(() => {
        if (isLoggedIn && voterStatus) {
            navigate('/voter-dashboard');
        }
    }, [isLoggedIn, voterStatus, navigate]);

    const checkLoginStatus = async () => {
        setCheckingStatus(true);
        try {
            const response = await api.get('/voter/status');
            // If we get a successful response, user is logged in
            setIsLoggedIn(true);
            setVoterStatus(response.data);
        } catch (err) {
            // Not logged in or session expired
            setIsLoggedIn(false);
            setVoterStatus(null);
        } finally {
            setCheckingStatus(false);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;

        // For registration number, only allow digits and max 10 characters
        if (name === 'registration_number') {
            const digitsOnly = value.replace(/\D/g, '').slice(0, 10);
            setFormData(prev => ({ ...prev, [name]: digitsOnly }));
        } else {
            setFormData(prev => ({ ...prev, [name]: value }));
        }

        // Clear error on input
        setError('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        // Validation
        if (!formData.registration_number || !formData.password) {
            setError('Please fill in all fields');
            return;
        }

        if (formData.registration_number.length !== 10) {
            setError('Registration number must be 10 digits');
            return;
        }

        setLoading(true);

        try {
            await api.post('/voter/login', formData);

            // Fetch voter status after successful login
            const statusResponse = await api.get('/voter/status');
            setIsLoggedIn(true);
            setVoterStatus(statusResponse.data);
            setFormData({ registration_number: '', password: '' });
        } catch (err) {
            setError(err.response?.data?.error || 'Login failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const handleEnterVotingBooth = () => {
        navigate('/vote');
    };

    const handleLogout = async () => {
        try {
            await api.post('/voter/logout');
        } catch (err) {
            // Ignore logout errors
        } finally {
            setIsLoggedIn(false);
            setVoterStatus(null);
            setFormData({ registration_number: '', password: '' });
        }
    };

    // Loading state while checking login
    if (checkingStatus) {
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

    // LOGIN FORM (When not logged in)
    return (
        <div className="min-h-screen flex items-center justify-center py-8">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="w-[92%] mx-auto max-w-[400px]"
            >
                {/* Header */}
                <div className="text-center mb-8">
                    <motion.h1
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.2 }}
                        className="text-4xl font-bold mb-2 text-gradient"
                    >
                        MRPC VOTING
                    </motion.h1>
                    <motion.p
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.3 }}
                        className="text-zinc-400"
                    >
                        MODEL RESIDENTIAL POLYTECHNIC COLLEGE
                    </motion.p>
                </div>

                {/* Login Card */}
                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.4 }}
                    className="glass-card p-8"
                >
                    <h2 className="text-2xl font-semibold mb-6">Student Login</h2>

                    {error && (
                        <motion.div
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="bg-red-500/10 border border-red-500/30 text-red-400 px-4 py-3 rounded-xl mb-4"
                        >
                            {error}
                        </motion.div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-4">
                        {/* Registration Number */}
                        <div>
                            <label className="block text-sm font-medium mb-2 text-zinc-300">
                                Register Number
                            </label>
                            <input
                                type="text"
                                name="registration_number"
                                value={formData.registration_number}
                                onChange={handleChange}
                                inputMode="numeric"
                                pattern="[0-9]*"
                                maxLength="10"
                                placeholder="Enter 10-digit number"
                                className="glass-input w-full"
                                disabled={loading}
                                autoComplete="off"
                            />
                            <p className="text-xs text-zinc-500 mt-1">
                                {formData.registration_number.length}/10 digits
                            </p>
                        </div>

                        {/* Password */}
                        <div>
                            <label className="block text-sm font-medium mb-2 text-zinc-300">
                                Password
                            </label>
                            <input
                                type="password"
                                name="password"
                                value={formData.password}
                                onChange={handleChange}
                                placeholder="Enter your password"
                                className="glass-input w-full"
                                disabled={loading}
                                autoComplete="current-password"
                            />
                        </div>

                        {/* Submit Button */}
                        <motion.button
                            type="submit"
                            disabled={loading}
                            whileTap={{ scale: 0.98 }}
                            className="btn-primary w-full h-12 flex items-center justify-center"
                        >
                            {loading ? (
                                <div className="spinner border-zinc-950"></div>
                            ) : (
                                'Sign In'
                            )}
                        </motion.button>
                    </form>
                </motion.div>

                {/* Footer */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.6 }}
                    className="text-center mt-6 text-zinc-500 text-sm"
                >
                    <p>© 2025 MODEL RESIDENTIAL POLYTECHNIC COLLEGE</p>
                    <p className="mt-1">Secure Voting System</p>
                </motion.div>
            </motion.div>
        </div>
    );
};

export default Login;
