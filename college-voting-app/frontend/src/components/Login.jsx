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
import AntigravityBackground from './AntigravityBackground';

const Login = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    registration_number: '',
    password: '',
  });
  const [showPassword, setShowPassword] = useState(false);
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
    } catch {
      // Not logged in or session expired
      setIsLoggedIn(false);
      setVoterStatus(null);
    } finally {
      setCheckingStatus(false);
    }
  };

  const handleChange = e => {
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

  const handleSubmit = async e => {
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

  // Loading state while checking login
  if (checkingStatus) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <AntigravityBackground variant="digital" />
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center relative z-10"
        >
          <div className="spinner border-white/20 border-t-white w-12 h-12 mx-auto mb-4"></div>
          <p className="text-zinc-400">Loading...</p>
        </motion.div>
      </div>
    );
  }

  // LOGIN FORM (When not logged in)
  return (
    <div className="min-h-screen flex items-center justify-center py-8 relative overflow-hidden bg-black font-['Inter']">
      <AntigravityBackground variant="digital" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-[550px] relative z-10 px-4 mb-24 md:mb-0"
      >
        {/* Header */}

        {/* Login Card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.4 }}
          className="w-full p-[70px_40px_90px] rounded-[24px] bg-black/40 border border-white/10 shadow-2xl relative"
        >
          <h1
            className="text-3xl mb-2 font-audiowide text-center uppercase text-shimmer"
          >
            VOTING SYSTEM
          </h1>
          <h2 className="text-center text-zinc-500 font-bold tracking-widest uppercase text-sm mb-8">
            STUDENT LOGIN
          </h2>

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
              <label className="block text-xs font-semibold mb-2 text-zinc-500 uppercase tracking-widest font-minimal">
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
                className="w-full bg-zinc-900/50 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-zinc-500 focus:outline-none focus:ring-1 focus:ring-white/20 transition-all"
                disabled={loading}
                autoComplete="off"
              />
              <p className="text-zinc-500 mt-1" style={{ fontSize: '0.75rem' }}>
                {formData.registration_number.length}/10 digits
              </p>
            </div>

            {/* Password */}
            <div>
              <label className="block text-xs font-semibold mb-2 text-zinc-500 uppercase tracking-wider font-minimal">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Enter your password"
                  className="w-full bg-zinc-900/50 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-zinc-500 focus:outline-none focus:ring-1 focus:ring-white/20 transition-all pr-12"
                  disabled={loading}
                  autoComplete="current-password"
                  maxLength={100}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white transition-colors"
                >
                  {showPassword ? (
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                      strokeWidth={1.5}
                      stroke="currentColor"
                      className="w-5 h-5"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M3.98 8.223A10.477 10.477 0 0 0 1.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.451 10.451 0 0 1 12 4.5c4.756 0 8.773 3.162 10.065 7.498a10.522 10.522 0 0 1-4.293 5.774M6.228 6.228 3 3m3.228 3.228 3.65 3.65m7.894 7.894L21 21m-3.228-3.228-3.65-3.65m0 0a3 3 0 1 0-4.243-4.243m4.242 4.242L9.88 9.88"
                      />
                    </svg>
                  ) : (
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                      strokeWidth={1.5}
                      stroke="currentColor"
                      className="w-5 h-5"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z"
                      />
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z"
                      />
                    </svg>
                  )}
                </button>
              </div>
            </div>

            {/* Submit Button */}
            <motion.button
              type="submit"
              disabled={loading}
              whileTap={{ scale: 0.98 }}
              className="w-full h-12 flex items-center justify-center bg-white text-black font-semibold rounded-xl mt-6 hover:bg-zinc-200 transition-colors"
            >
              {loading ? <div className="spinner border-zinc-950"></div> : 'Sign In'}
            </motion.button>
          </form>
        </motion.div>

        {/* Footer */}
      </motion.div>

      {/* Footer */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6 }}
        className="absolute bottom-32 md:bottom-10 left-0 w-full text-center text-zinc-500 text-sm z-20"
      >
        <p>© 2026 MODEL RESIDENTIAL POLYTECHNIC COLLEGE KUZHALMANNAM</p>
        <p className="mt-1">Election Management System</p>
      </motion.div>
    </div >
  );
};

export default Login;
