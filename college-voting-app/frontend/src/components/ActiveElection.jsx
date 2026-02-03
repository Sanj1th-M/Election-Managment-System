/**
 * =====================================================
 * MODEL RESIDENTIAL POLYTECHNIC COLLEGE
 * Active Election Component
 * =====================================================
 */

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import api from '../utils/api';

const ActiveElection = () => {
    const navigate = useNavigate();
    const [voterStatus, setVoterStatus] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchVoterStatus = async () => {
            setLoading(true);
            try {
                const response = await api.get('/voter/status');
                setVoterStatus(response.data);
            } catch {
                setError('Failed to fetch dashboard data. Please log in again.');
                navigate('/');
            } finally {
                setLoading(false);
            }
        };

        fetchVoterStatus();
    }, [navigate]);

    const handleEnterVotingBooth = () => {
        navigate('/vote');
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center py-12">
                <div className="spinner border-white/20 border-t-white w-10 h-10"></div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="text-center py-12">
                <p className="text-red-400 mb-4">{error}</p>
                <button onClick={() => navigate('/')} className="btn-secondary">
                    Back to Login
                </button>
            </div>
        );
    }

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-[800px] mx-auto"
        >
            <div className="mb-8">
                <h2 className="text-3xl font-bold text-white mb-2">Active Election</h2>
                <p className="text-zinc-400">View election status and voting information</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Election Status Card */}
                <div className="glass-card p-6 border-blue-500/20">
                    <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                        <span className="text-2xl">🗳️</span> Election Status
                    </h3>

                    {!voterStatus.electionActive ? (
                        <div className="bg-zinc-800/50 rounded-xl p-4 text-center">
                            <p className="text-zinc-400">No active elections at the moment.</p>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            <div className="bg-blue-500/10 border border-blue-500/20 rounded-xl p-4">
                                <p className="text-zinc-500 text-xs uppercase tracking-wider mb-1">Active Election</p>
                                <p className="text-white font-medium text-lg">{voterStatus.electionName}</p>
                            </div>

                            {voterStatus.hasVoted ? (
                                <div className="bg-green-500/10 border border-green-500/20 rounded-xl p-4 text-center">
                                    <p className="text-green-400 font-medium">✅ Vote Confirmed</p>
                                    <p className="text-zinc-500 text-sm mt-1">Thank you for voting!</p>
                                </div>
                            ) : (
                                <button
                                    onClick={handleEnterVotingBooth}
                                    className="btn-primary w-full py-4 text-lg shadow-lg shadow-blue-500/20"
                                >
                                    Enter Voting Booth
                                </button>
                            )}
                        </div>
                    )}
                </div>

                {/* Info Card */}
                <div className="glass-card p-6 border-zinc-700/30">
                    <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                        <span className="text-2xl">ℹ️</span> Voting Info
                    </h3>
                    <ul className="space-y-3 text-zinc-400 text-sm">
                        <li className="flex gap-2">
                            <span className="text-blue-400">•</span>
                            Your vote is encrypted and anonymous.
                        </li>
                        <li className="flex gap-2">
                            <span className="text-blue-400">•</span>
                            You can only vote once per election.
                        </li>
                        <li className="flex gap-2">
                            <span className="text-blue-400">•</span>
                            Ensure you have a stable connection.
                        </li>
                    </ul>
                </div>
            </div>
        </motion.div>
    );
};

export default ActiveElection;
