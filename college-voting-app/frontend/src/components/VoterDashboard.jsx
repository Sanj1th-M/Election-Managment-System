/**
 * =====================================================
 * MODEL RESIDENTIAL POLYTECHNIC COLLEGE
 * Voter Dashboard Component
 * =====================================================
 */

import { motion } from 'framer-motion';

const VoterDashboard = () => {
    return (
        <div className="min-h-[80vh] flex items-center justify-center">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className="text-center max-w-2xl mx-auto px-6"
            >
                {/* Animated Icon */}
                <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
                    className="mb-8"
                >
                    <div className="w-32 h-32 mx-auto rounded-full bg-gradient-to-br from-blue-600 to-indigo-700 flex items-center justify-center shadow-2xl shadow-blue-600/30">
                        <span className="text-6xl">🗳️</span>
                    </div>
                </motion.div>

                {/* Welcome Message */}
                <motion.h1
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.4 }}
                    className="text-5xl font-bold text-white mb-4"
                >
                    Welcome Back!
                </motion.h1>

                <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.5 }}
                    className="text-xl text-zinc-400 mb-8"
                >
                    Secure Student Voting Portal
                </motion.p>

                {/* Security Badge */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.8 }}
                    className="mt-8 flex items-center justify-center gap-2 text-zinc-500 text-sm"
                >
                    <span className="text-green-500">🔒</span>
                    <span>Your vote is encrypted and anonymous</span>
                </motion.div>
            </motion.div>
        </div>
    );
};

export default VoterDashboard;
