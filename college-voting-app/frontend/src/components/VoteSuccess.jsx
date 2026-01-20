/**
 * =====================================================
 * MODEL RESIDENTIAL POLYTECHNIC COLLEGE
 * Vote Success Page
 * =====================================================
 */

import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';

const VoteSuccess = () => {
    const navigate = useNavigate();

    useEffect(() => {
        // Auto-redirect after 5 seconds
        const timer = setTimeout(() => {
            navigate('/');
        }, 5000);

        return () => clearTimeout(timer);
    }, [navigate]);

    return (
        <div className="min-h-[70vh] flex items-center justify-center">
            <motion.div
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="bg-white/[0.02] border border-white/5 p-16 rounded-[4rem] max-w-xl w-full text-center relative overflow-hidden shadow-3xl"
            >
                {/* Background Glow */}
                <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-white/[0.03] rounded-full blur-[100px] pointer-events-none"></div>

                <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
                    className="w-32 h-32 bg-white rounded-full flex items-center justify-center mx-auto mb-10 text-6xl shadow-2xl shadow-white/10"
                >
                    ✅
                </motion.div>

                <motion.h1
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                    className="text-4xl font-black mb-6 text-white"
                >
                    Submission Confirmed
                </motion.h1>

                <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.6 }}
                    className="text-zinc-500 text-lg mb-12 leading-relaxed max-w-sm mx-auto"
                >
                    Your ballot has been securely recorded and added to the official tally. Thank you for voting!
                </motion.p>

                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.8 }}
                    className="space-y-6"
                >
                    <button
                        onClick={() => navigate('/')}
                        className="bg-white text-zinc-950 px-12 py-5 rounded-2xl font-bold text-lg hover:scale-105 transition-all w-full shadow-xl shadow-white/5 active:scale-95"
                    >
                        Return to Dashboard
                    </button>

                    <div className="flex items-center justify-center gap-3">
                        <div className="w-1.5 h-1.5 rounded-full bg-zinc-700 animate-pulse"></div>
                        <p className="text-zinc-600 text-sm font-medium">
                            Auto-redirecting in 5 seconds
                        </p>
                    </div>
                </motion.div>
            </motion.div>
        </div>
    );
};

export default VoteSuccess;
