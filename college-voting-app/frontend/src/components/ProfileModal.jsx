/**
 * =====================================================
 * MODEL RESIDENTIAL POLYTECHNIC COLLEGE
 * Profile Modal Component
 * =====================================================
 */

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../utils/api';

const ProfileModal = ({ isOpen, onClose }) => {
    const [formData, setFormData] = useState({
        currentPassword: '',
        newUsername: '',
        newPassword: '',
        confirmNewPassword: ''
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
        setError('');
        setSuccess('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        // Basic Validation
        if (!formData.currentPassword) {
            setError('Current password is required');
            return;
        }

        if (formData.newPassword && formData.newPassword !== formData.confirmNewPassword) {
            setError('New passwords do not match');
            return;
        }

        setLoading(true);

        try {
            const response = await api.put('/auth/update-profile', {
                currentPassword: formData.currentPassword,
                newUsername: formData.newUsername || undefined,
                newPassword: formData.newPassword || undefined
            });

            setSuccess(response.data.message);
            // Reset fields except current password maybe? No, reset all for security.
            setFormData({
                currentPassword: '',
                newUsername: '',
                newPassword: '',
                confirmNewPassword: ''
            });

            // Optional: Close modal after delay
            setTimeout(() => {
                onClose();
            }, 2000);

        } catch (err) {
            setError(err.response?.data?.error || 'Failed to update profile');
        } finally {
            setLoading(false);
        }
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="modal-overlay">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9, y: 20 }}
                        className="modal-content max-w-lg"
                    >
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-2xl font-bold text-gradient">Admin Profile</h2>
                            <button
                                onClick={onClose}
                                className="text-zinc-400 hover:text-white transition-colors"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>

                        {error && (
                            <div className="bg-red-500/10 border border-red-500/30 text-red-400 px-4 py-3 rounded-xl mb-4 text-sm">
                                {error}
                            </div>
                        )}

                        {success && (
                            <div className="bg-green-500/10 border border-green-500/30 text-green-400 px-4 py-3 rounded-xl mb-4 text-sm">
                                {success}
                            </div>
                        )}

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium mb-2 text-zinc-300">
                                    Current Password <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="password"
                                    name="currentPassword"
                                    value={formData.currentPassword}
                                    onChange={handleChange}
                                    placeholder="Required to verify identity"
                                    className="glass-input w-full"
                                    required
                                />
                            </div>

                            <hr className="border-white/5 my-4" />

                            <div>
                                <label className="block text-sm font-medium mb-2 text-zinc-300">
                                    New Username
                                </label>
                                <input
                                    type="text"
                                    name="newUsername"
                                    value={formData.newUsername}
                                    onChange={handleChange}
                                    placeholder="Leave blank to keep current"
                                    className="glass-input w-full"
                                />
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium mb-2 text-zinc-300">
                                        New Password
                                    </label>
                                    <input
                                        type="password"
                                        name="newPassword"
                                        value={formData.newPassword}
                                        onChange={handleChange}
                                        placeholder="Leave blank to keep current"
                                        className="glass-input w-full"
                                    />
                                    {formData.newPassword && (
                                        <div className="mt-2 space-y-1">
                                            {[
                                                { label: '8+ chars', regex: /.{8,}/ },
                                                { label: 'Uppercase', regex: /[A-Z]/ },
                                                { label: 'Lowercase', regex: /[a-z]/ },
                                                { label: 'Number', regex: /[0-9]/ },
                                                { label: 'Special (!@#$%^&*)', regex: /[!@#$%^&*]/ }
                                            ].map((rule, idx) => (
                                                <div key={idx} className="flex items-center gap-2 text-[10px] uppercase tracking-wider font-bold">
                                                    <div className={`w-1.5 h-1.5 rounded-full ${rule.regex.test(formData.newPassword) ? 'bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)]' : 'bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.6)]'}`}></div>
                                                    <span className={rule.regex.test(formData.newPassword) ? 'text-green-500' : 'text-red-500'}>
                                                        {rule.label}
                                                    </span>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                                <div>
                                    <label className="block text-sm font-medium mb-2 text-zinc-300">
                                        Confirm New Password
                                    </label>
                                    <input
                                        type="password"
                                        name="confirmNewPassword"
                                        value={formData.confirmNewPassword}
                                        onChange={handleChange}
                                        placeholder="Confirm new password"
                                        className="glass-input w-full"
                                    />
                                    {formData.confirmNewPassword && (
                                        <div className={`mt-2 text-[10px] uppercase tracking-wider font-bold flex items-center gap-2 ${formData.newPassword === formData.confirmNewPassword ? 'text-green-500' : 'text-red-500'}`}>
                                            <div className={`w-1.5 h-1.5 rounded-full ${formData.newPassword === formData.confirmNewPassword ? 'bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)]' : 'bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.6)]'}`}></div>
                                            {formData.newPassword === formData.confirmNewPassword ? 'Passwords match' : 'Passwords do not match'}
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div className="flex gap-4 mt-8">
                                <button
                                    type="button"
                                    onClick={onClose}
                                    className="btn-secondary flex-1"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="btn-primary flex-1 flex items-center justify-center"
                                >
                                    {loading ? <div className="spinner border-zinc-950"></div> : 'Update Profile'}
                                </button>
                            </div>
                        </form>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
};

export default ProfileModal;
