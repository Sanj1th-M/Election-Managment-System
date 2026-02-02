/**
 * =====================================================
 * MODEL RESIDENTIAL POLYTECHNIC COLLEGE
 * Voting Ballot Page (Route: /vote)
 * =====================================================
 */

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../utils/api';
import { useIdleTimer } from '../utils/idleTimer';

const VotingBallot = () => {
    const navigate = useNavigate();
    const [ballot, setBallot] = useState(null);
    const [election, setElection] = useState(null);
    const [selectedVotes, setSelectedVotes] = useState({});
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [showConfirmModal, setShowConfirmModal] = useState(false);
    const [error, setError] = useState('');
    const [votingProgress, setVotingProgress] = useState({ completed: 0, total: 0 });

    // Auto-logout after 15 minutes of inactivity
    useIdleTimer(() => {
        handleLogout();
    });

    // Fetch ballot on mount
    useEffect(() => {
        fetchBallot();
    }, []);

    const fetchBallot = async () => {
        try {
            const response = await api.get('/voter/ballot');
            setElection(response.data.election);
            setBallot(response.data.ballot);
            setVotingProgress({ completed: 0, total: response.data.ballot.length });
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to load ballot');
        } finally {
            setLoading(false);
        }
    };

    const handleSelectCandidate = (positionId, candidateId) => {
        setSelectedVotes(prev => {
            const updated = {
                ...prev,
                [positionId]: candidateId
            };

            // Update progress
            const newCompleted = Object.keys(updated).length;
            setVotingProgress({ completed: newCompleted, total: ballot?.length || 0 });

            return updated;
        });
    };

    const handleSubmitClick = () => {
        // Validation: Check if all positions have a selection
        const allPositionsSelected = ballot?.every(position =>
            selectedVotes[position.position_id]
        );

        if (!allPositionsSelected) {
            setError('Please select a candidate for each position');
            return;
        }

        setShowConfirmModal(true);
    };

    const handleConfirmVote = async () => {
        setSubmitting(true);
        setShowConfirmModal(false);

        // Format votes for API
        const votes = Object.entries(selectedVotes).map(([position_id, candidate_id]) => ({
            position_id: parseInt(position_id),
            candidate_id: parseInt(candidate_id)
        }));

        try {
            await api.post('/voter/vote', { votes });

            // Success - redirect to success page
            navigate('/vote-success');
        } catch (err) {
            setError(err.response?.data?.error || 'Vote submission failed');
            setSubmitting(false);
        }
    };

    const handleLogout = async () => {
        try {
            await api.post('/voter/logout');
        } catch (err) {
            // Ignore logout errors
        } finally {
            navigate('/');
        }
    };

    if (loading) {
        return (
            <div className="min-h-[50vh] flex items-center justify-center">
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-center"
                >
                    <div className="spinner border-white/20 border-t-white w-12 h-12 mx-auto mb-4"></div>
                    <p className="text-zinc-400 font-medium">Preparing your ballot...</p>
                </motion.div>
            </div>
        );
    }

    if (error && !ballot) {
        return (
            <div className="min-h-[60vh] flex items-center justify-center px-4">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="glass-card p-10 max-w-md w-full text-center"
                >
                    <div className="text-6xl mb-6">⚠️</div>
                    <h2 className="text-2xl font-bold mb-3">Something went wrong</h2>
                    <p className="text-zinc-400 mb-8">{error}</p>
                    <button onClick={() => navigate('/')} className="btn-primary w-full">
                        Return to Login
                    </button>
                </motion.div>
            </div>
        );
    }

    return (
        <div className="py-4">
            {/* Page Header */}
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-10"
            >
                <div>
                    <h1 className="text-4xl font-extrabold tracking-tight mb-2">{election?.name}</h1>
                    <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-green-500 status-dot-active"></div>
                        <p className="text-zinc-500 font-medium">
                            Active Election • Select one candidate for each position
                        </p>
                    </div>
                </div>
            </motion.div>

            {/* Progress Indicator */}
            <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-8 glass-card p-6 rounded-2xl"
            >
                <div className="flex items-center justify-between mb-3">
                    <span className="text-sm font-bold text-zinc-400">BALLOT PROGRESS</span>
                    <span className="text-lg font-black text-white">
                        {votingProgress.completed} / {votingProgress.total}
                    </span>
                </div>
                <div className="w-full bg-white/5 rounded-full h-3 overflow-hidden">
                    <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${(votingProgress.completed / votingProgress.total) * 100}%` }}
                        transition={{ duration: 0.3 }}
                        className="h-full bg-gradient-to-r from-green-500 to-emerald-400"
                    />
                </div>
                {votingProgress.completed < votingProgress.total && (
                    <p className="text-sm text-zinc-500 mt-3">
                        Select a candidate for {votingProgress.total - votingProgress.completed} more {votingProgress.total - votingProgress.completed === 1 ? 'position' : 'positions'}
                    </p>
                )}
                {votingProgress.completed === votingProgress.total && votingProgress.total > 0 && (
                    <p className="text-sm text-green-400 mt-3 flex items-center gap-2">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                        </svg>
                        All positions selected! Ready to submit.
                    </p>
                )}
            </motion.div>

            {/* Error Message */}
            {error && (
                <motion.div
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="bg-red-500/10 border border-red-500/30 text-red-400 px-6 py-4 rounded-2xl mb-8"
                >
                    {error}
                </motion.div>
            )}

            {/* Ballot Content */}
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.2 }}
                className="space-y-12"
            >
                {ballot?.map((position, index) => (
                    <motion.div
                        key={position.position_id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className="bg-white/[0.02] border border-white/5 rounded-[2rem] p-8 shadow-2xl relative overflow-hidden group"
                    >
                        {/* Decorative Gradient Overlay */}
                        <div className="absolute top-0 right-0 -mr-20 -mt-20 w-64 h-64 bg-white/[0.02] rounded-full blur-3xl pointer-events-none group-hover:bg-white/[0.04] transition-colors duration-700"></div>

                        <div className="relative z-10">
                            <h2 className="text-2xl font-bold mb-8 text-white flex items-center gap-4">
                                <span className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-sm font-bold text-zinc-400 border border-white/10">{index + 1}</span>
                                {position.position_title}
                            </h2>

                            {/* Candidates Grid */}
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {position.candidates?.map((candidate) => {
                                    if (!candidate.id) return null;
                                    const isSelected = selectedVotes[position.position_id] === candidate.id;

                                    return (
                                        <motion.div
                                            key={candidate.id}
                                            whileHover={{ scale: 1.02, backgroundColor: 'rgba(255,255,255,0.05)' }}
                                            whileTap={{ scale: 0.98 }}
                                            onClick={() => handleSelectCandidate(position.position_id, candidate.id)}
                                            className={`relative p-6 rounded-3xl border-2 transition-all cursor-pointer ${isSelected
                                                ? 'bg-white/10 border-white shadow-2xl shadow-white/5'
                                                : 'bg-white/[0.03] border-white/5 hover:border-white/20'
                                                }`}
                                        >
                                            {/* Candidate Photo */}
                                            {candidate.photo_url ? (
                                                <img
                                                    src={candidate.photo_url}
                                                    alt={candidate.name}
                                                    className="w-28 h-28 rounded-2xl mx-auto mb-6 object-cover border-2 border-white/10"
                                                />
                                            ) : (
                                                <div className="w-28 h-28 rounded-2xl mx-auto mb-6 bg-white/5 flex items-center justify-center text-5xl border-2 border-white/5">
                                                    👤
                                                </div>
                                            )}

                                            <h3 className="text-xl font-bold text-center mb-2">{candidate.name}</h3>
                                            {candidate.bio && (
                                                <p className="text-zinc-500 text-sm text-center line-clamp-2 leading-relaxed px-2">
                                                    {candidate.bio}
                                                </p>
                                            )}

                                            {/* Selected Badge */}
                                            <AnimatePresence>
                                                {isSelected && (
                                                    <motion.div
                                                        initial={{ opacity: 0, scale: 0.8 }}
                                                        animate={{ opacity: 1, scale: 1 }}
                                                        exit={{ opacity: 0, scale: 0.8 }}
                                                        className="absolute -top-3 -right-3 w-8 h-8 bg-white text-zinc-950 rounded-full flex items-center justify-center shadow-xl border-4 border-zinc-900"
                                                    >
                                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
                                                        </svg>
                                                    </motion.div>
                                                )}
                                            </AnimatePresence>
                                        </motion.div>
                                    );
                                })}
                            </div>
                        </div>
                    </motion.div>
                ))}
            </motion.div>

            {/* Submit Action */}
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.4 }}
                className="mt-16 flex justify-center pb-24"
            >
                <button
                    onClick={handleSubmitClick}
                    disabled={submitting || votingProgress.completed < votingProgress.total}
                    className="group relative bg-white text-zinc-950 px-16 py-6 rounded-[2rem] font-black text-2xl hover:scale-105 transition-all shadow-2xl shadow-white/20 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
                >
                    <span className="relative z-10 flex items-center gap-3">
                        {submitting ? <div className="spinner !border-zinc-950"></div> : 'Confirm Your Vote'}
                    </span>
                </button>
            </motion.div>

            {/* Confirmation Modal */}
            <AnimatePresence>
                {showConfirmModal && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="modal-overlay !bg-black/80 backdrop-blur-md"
                        onClick={() => setShowConfirmModal(false)}
                    >
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0, y: 20 }}
                            animate={{ scale: 1, opacity: 1, y: 0 }}
                            exit={{ scale: 0.9, opacity: 0, y: 20 }}
                            onClick={(e) => e.stopPropagation()}
                            className="bg-zinc-900 border border-white/10 p-10 rounded-[3rem] max-w-lg w-full text-center shadow-3xl"
                        >
                            <div className="w-24 h-24 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-8 text-6xl">🗳️</div>
                            <h2 className="text-3xl font-black mb-4">Final Confirmation</h2>
                            <p className="text-zinc-500 text-lg mb-10 leading-relaxed">
                                You are about to submit your official vote. This action is encrypted and permanent. Proceed?
                            </p>

                            <div className="flex flex-col sm:flex-row gap-4">
                                <button
                                    onClick={() => setShowConfirmModal(false)}
                                    className="flex-1 py-5 rounded-2xl font-bold bg-white/5 text-white hover:bg-white/10 transition-all border border-white/5"
                                >
                                    Review Again
                                </button>
                                <button
                                    onClick={handleConfirmVote}
                                    className="flex-1 py-5 rounded-2xl font-black bg-white text-zinc-950 hover:bg-zinc-200 transition-all shadow-xl shadow-white/5"
                                >
                                    Submit Now
                                </button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default VotingBallot;
