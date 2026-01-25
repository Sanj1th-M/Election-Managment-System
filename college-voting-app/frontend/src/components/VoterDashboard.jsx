import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';
import VoterProfileModal from './VoterProfileModal';
import AlertDialog from './AlertDialog';
import {
    User,
    LayoutDashboard,
    Users,
    CheckCircle,
    Trophy,
    BookOpen,
    Bell,
    LogOut,
    Timer,
    ChevronRight,
    ShieldCheck,
    Award,
    Loader2,
    AlertCircle,
    Lock,
    Edit2,
    Save,
    X
} from 'lucide-react';

/**
 * PRO-LEVEL VOTER PORTAL
 * Features: Dynamic Status, Candidate Voting, Result Tracking, and Profile Management
 * Styling: High-Fidelity Glassmorphism
 */

const VoterDashboard = () => {
    const navigate = useNavigate();
    // --- STATE MANAGEMENT ---
    const [currentTab, setCurrentTab] = useState('dashboard');
    const [loading, setLoading] = useState(true);
    const [votingInProgress, setVotingInProgress] = useState(false);
    const [showVoteSuccess, setShowVoteSuccess] = useState(false);
    const [showProfileModal, setShowProfileModal] = useState(false);

    // Alert State
    const [alert, setAlert] = useState({
        isOpen: false,
        type: 'info',
        title: '',
        message: '',
        onConfirm: null,
        showCancel: false,
        confirmText: 'OK'
    });

    // Profile Editing State
    const [editingName, setEditingName] = useState(false);
    const [newName, setNewName] = useState('');
    const [passwordForUpdate, setPasswordForUpdate] = useState(''); // New State for re-auth

    // Data State
    const [voter, setVoter] = useState(null);
    const [status, setStatus] = useState({ hasVoted: false, electionActive: false, election: null, name: null, registration_number: null });
    const [candidates, setCandidates] = useState([]);
    const [timeRemaining, setTimeRemaining] = useState('--:--:--');
    const [serverTimeOffset, setServerTimeOffset] = useState(0); // Offset between client and server IST
    const [notifications, setNotifications] = useState([]);
    const [liveMetrics, setLiveMetrics] = useState({
        electionActive: false,
        electionStatus: 'INACTIVE',
        totalVoters: 0,
        participatedVoters: 0,
        engagementPercent: 0,
        totalVotesCast: 0
    });
    const [electionResults, setElectionResults] = useState([]);
    const [resultsLoading, setResultsLoading] = useState(false);
    const [resultsError, setResultsError] = useState(null);

    // --- HELPER WRAPPER FOR ALERTS ---
    const showAlert = (type, title, message, onConfirm = null) => {
        setAlert({
            isOpen: true,
            type,
            title,
            message,
            onConfirm,
            showCancel: !!onConfirm,
            confirmText: onConfirm ? 'CONFIRM' : 'OK'
        });
    };

    const closeAlert = () => {
        setAlert(prev => ({ ...prev, isOpen: false }));
    };

    // --- SERVER TIME SYNC ---
    // Sync with server IST time on mount to prevent client clock manipulation
    useEffect(() => {
        const syncServerTime = async () => {
            try {
                const res = await api.get('/server-time');
                const serverTimestamp = res.data.timestamp;
                const clientTimestamp = new Date().getTime();
                const offset = serverTimestamp - clientTimestamp;
                setServerTimeOffset(offset);
                console.log(`[TIME SYNC] Server IST offset: ${offset}ms`);
            } catch (err) {
                console.error('Failed to sync server time:', err);
            }
        };
        syncServerTime();

        // Re-sync every 5 minutes to account for clock drift
        const syncInterval = setInterval(syncServerTime, 5 * 60 * 1000);
        return () => clearInterval(syncInterval);
    }, []);

    // --- HELPER FUNCTIONS ---
    const formatRelativeTime = (timestamp) => {
        const now = new Date();
        const time = new Date(timestamp);
        const diffMs = now - time;
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMs / 3600000);
        const diffDays = Math.floor(diffMs / 86400000);

        if (diffMins < 1) return 'Just now';
        if (diffMins < 60) return `${diffMins}m ago`;
        if (diffHours < 24) return `Started ${diffHours}h ago`;
        return `${diffDays}d ago`;
    };

    // --- API INTEGRATION ---
    useEffect(() => {
        const initPortal = async () => {
            await fetchVoterStatus();
            await fetchLiveLogs();
            await fetchLiveMetrics();
            setLoading(false);
        };
        initPortal();

        // Refresh live metrics every 30 seconds
        const metricsInterval = setInterval(fetchLiveMetrics, 30000);
        return () => clearInterval(metricsInterval);
    }, []);

    // Fetch election results when viewing results tab and election is not active
    useEffect(() => {
        if (currentTab === 'results' && !liveMetrics.electionActive) {
            fetchElectionResults();
        }
    }, [currentTab, liveMetrics.electionActive]);

    const fetchVoterStatus = async () => {
        try {
            const res = await api.get('/voter/status');
            const data = res.data;

            setStatus({
                hasVoted: data.hasVoted,
                electionActive: data.electionActive,
                election: data.electionActive ? {
                    name: data.electionName,
                    endTime: data.electionEndDate
                } : null,
                name: data.name,
                registration_number: data.registration_number
            });

            if (data.name) {
                setNewName(data.name);
            }

            if (data.electionActive) {
                fetchCandidates();
            }
        } catch (err) {
            console.error("Status Check Failed", err);
        }
    };

    // Countdown Timer Effect (IST-based using server time sync)
    useEffect(() => {
        if (!status.electionActive || !status.election?.endTime) {
            setTimeRemaining('--:--:--');
            return;
        }

        const updateCountdown = () => {
            // Use server-synced IST time instead of client system time
            const clientNow = new Date();
            const serverNow = new Date(clientNow.getTime() + serverTimeOffset);
            const endTime = new Date(status.election.endTime);
            const diff = endTime - serverNow;

            if (diff <= 0) {
                setTimeRemaining('00:00:00');
                return;
            }

            const hours = Math.floor(diff / (1000 * 60 * 60));
            const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
            const seconds = Math.floor((diff % (1000 * 60)) / 1000);

            setTimeRemaining(
                `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
            );
        };

        // Update immediately
        updateCountdown();

        // Update every second
        const interval = setInterval(updateCountdown, 1000);

        return () => clearInterval(interval);
    }, [status.electionActive, status.election?.endTime, serverTimeOffset]);

    const fetchCandidates = async () => {
        try {
            const res = await api.get('/voter/candidates');
            setCandidates(res.data);
        } catch (err) {
            console.error("Candidate Fetch Failed");
        }
    };

    const fetchLiveMetrics = async () => {
        try {
            const res = await api.get('/voter/live-metrics');
            setLiveMetrics(res.data);
        } catch (err) {
            console.error("Live Metrics Fetch Failed", err);
        }
    };

    const fetchLiveLogs = async () => {
        try {
            const res = await api.get('/voter/live-logs');
            const logsData = res.data.logs || [];

            // Format logs with relative time
            const formattedLogs = logsData.map(log => ({
                id: log.id,
                title: log.title,
                time: formatRelativeTime(log.timestamp),
                type: log.type
            }));

            setNotifications(formattedLogs);
        } catch (err) {
            console.error("Live Logs Fetch Failed", err);
            // Keep empty array on error
        }
    };

    const fetchElectionResults = async () => {
        setResultsLoading(true);
        setResultsError(null);
        try {
            console.log("Fetching election results...");
            const res = await api.get('/voter/results');
            console.log("Results fetched:", res.data);
            setElectionResults(res.data);
        } catch (err) {
            console.error("Election Results Fetch Failed", err);
            setResultsError(err.response?.data?.error || "Failed to load results. Please try again.");
            setElectionResults([]);
        } finally {
            setResultsLoading(false);
        }
    };

    const processVoteSubmission = async (candidate) => {
        setVotingInProgress(true);
        try {
            // Transform to backend-expected format: { votes: [{ position_id, candidate_id }] }
            const res = await api.post('/voter/vote', {
                votes: [{
                    position_id: candidate.position_id,
                    candidate_id: candidate.id
                }]
            });

            if (res.status === 200) {
                setShowVoteSuccess(true);
                // Delay to show the animation before updating UI
                setTimeout(async () => {
                    await fetchVoterStatus();
                    await fetchLiveLogs(); // Refresh live logs after voting
                    setShowVoteSuccess(false);
                    setCurrentTab('dashboard');
                }, 2500);
            }
        } catch (err) {
            const msg = err.response?.data?.message || err.response?.data?.error || "Vote submission failed";
            showAlert('error', 'Submission Failed', msg);
        } finally {
            setVotingInProgress(false);
        }
    };

    const handleCastVote = (candidate) => {
        showAlert(
            'warning',
            'Confirm Vote Submission',
            `Are you sure you want to cast your vote for ${candidate.name?.toUpperCase()}? This action is final and cannot be undone.`,
            () => processVoteSubmission(candidate)
        );
    };

    const handleUpdateName = async () => {
        if (!passwordForUpdate) {
            showAlert('warning', 'Authentication Required', 'Please enter your password to verify your identity.');
            return;
        }

        try {
            const res = await api.put('/voter/profile', {
                name: newName,
                password: passwordForUpdate
            });

            setStatus(prev => ({ ...prev, name: res.data.name }));
            setEditingName(false);
            setPasswordForUpdate('');
            showAlert('success', 'Profile Updated', 'Your display name has been updated successfully.');
        } catch (err) {
            const msg = err.response?.data?.error || "Failed to update name";
            if (err.response?.status === 401) {
                showAlert('error', 'Authentication Failed', 'Incorrect password. Please try again.');
            } else {
                showAlert('error', 'Update Failed', msg);
            }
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

    // --- LOADING RENDER ---
    if (loading) {
        return (
            <div className="min-h-screen bg-[#09090b] flex flex-col items-center justify-center text-white">
                <Loader2 className="animate-spin text-blue-500 mb-4" size={42} />
                <p className="text-zinc-600 font-bold uppercase tracking-[0.3em] text-[10px]">Initializing Secure Portal</p>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#09090b] text-zinc-100 selection:bg-white selection:text-black">
            <AlertDialog
                isOpen={alert.isOpen}
                onClose={closeAlert}
                type={alert.type}
                title={alert.title}
                message={alert.message}
                onConfirm={alert.onConfirm}
                showCancel={alert.showCancel}
                confirmText={alert.confirmText}
            />

            {/* Dynamic Background */}
            <div className="fixed inset-0 overflow-hidden pointer-events-none">
                <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-600/5 blur-[120px] rounded-full"></div>
                <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple-600/5 blur-[120px] rounded-full"></div>
            </div>

            {/* NAVIGATION HEADER */}
            <nav className="sticky top-0 z-50 bg-zinc-950/70 backdrop-blur-2xl border-b border-white/5 px-6 py-4">
                <div className="max-w-6xl mx-auto flex justify-between items-center">
                    <div className="flex items-center gap-3">
                        <div className="w-9 h-9 bg-white rounded-xl flex items-center justify-center shadow-lg shadow-white/10">
                            <span className="text-black font-black text-xs">M</span>
                        </div>
                        <div>
                            <h1 className="font-bold text-sm leading-none uppercase tracking-tight">MRPC</h1>
                            <p className="text-[10px] text-zinc-600 font-black uppercase tracking-widest mt-1">Election Node</p>
                        </div>
                    </div>

                    <div className="hidden md:flex items-center gap-8">
                        {['dashboard', 'results'].map(tab => (
                            <button
                                key={tab}
                                onClick={() => setCurrentTab(tab)}
                                className={`text-[10px] font-black uppercase tracking-widest transition-all ${currentTab === tab ? 'text-white' : 'text-zinc-600 hover:text-zinc-400'
                                    }`}
                            >
                                {tab}
                            </button>
                        ))}
                    </div>

                    <button
                        onClick={() => setCurrentTab('profile')}
                        className="w-10 h-10 rounded-2xl border border-white/5 flex items-center justify-center bg-zinc-900 hover:border-white/20 transition-all"
                    >
                        <User size={18} className="text-zinc-400" />
                    </button>
                </div>
            </nav>

            {/* MAIN CONTENT CONTAINER */}
            <main className="max-w-5xl mx-auto px-6 py-10 relative">

                {/* VIEW: DASHBOARD */}
                {currentTab === 'dashboard' && (
                    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
                        {/* Header Area */}
                        <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
                            <div>
                                <h2 className="text-3xl font-black tracking-tighter">STUDENT PORTAL</h2>
                                <p className="text-zinc-500 font-medium">Model Residential Polytechnic College, Kuzhalmannam</p>
                            </div>
                            {status.electionActive && (
                                <div className="flex items-center gap-4 bg-zinc-900/50 border border-white/5 p-4 rounded-3xl backdrop-blur-md">
                                    <Timer className="text-blue-500" size={24} />
                                    <div className="text-right">
                                        <p className="text-[10px] text-zinc-600 font-black uppercase tracking-widest">Time Remaining (IST)</p>
                                        <p className="font-mono text-xl font-bold">{timeRemaining}</p>
                                        <p className="text-[9px] text-zinc-700 font-bold uppercase tracking-widest mt-1">UTC+5:30</p>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* STATUS BOX: THE TRIPLE-STATE LOGIC */}
                        {!status.electionActive ? (
                            /* State 1: No Election Active */
                            <div className="p-12 rounded-[40px] border border-dashed border-zinc-800 bg-zinc-950/30 text-center">
                                <div className="w-16 h-16 bg-zinc-900 rounded-3xl flex items-center justify-center mx-auto mb-6">
                                    <AlertCircle className="text-zinc-700" size={32} />
                                </div>
                                <h3 className="text-xl font-bold text-zinc-500">No Active Elections</h3>
                                <p className="text-zinc-600 max-w-sm mx-auto mt-2 text-sm">There are currently no elections scheduled. Ballots will be available here when an election is activated by the administration.</p>
                            </div>
                        ) : (
                            /* State 2 & 3: Active Election (Eligible vs Voted) */
                            <div className={`p-10 rounded-[48px] border transition-all duration-1000 ${status.hasVoted
                                ? 'bg-emerald-500/5 border-emerald-500/10 shadow-2xl shadow-emerald-500/5'
                                : 'bg-blue-600/5 border-blue-500/10 shadow-2xl shadow-blue-500/5'
                                }`}>
                                <div className="flex flex-col md:flex-row justify-between items-center gap-10">
                                    <div className="space-y-5 text-center md:text-left">
                                        <div className={`w-14 h-14 rounded-3xl flex items-center justify-center mx-auto md:mx-0 ${status.hasVoted ? 'bg-emerald-500/10 text-emerald-400' : 'bg-blue-500/10 text-blue-400'
                                            }`}>
                                            {status.hasVoted ? <ShieldCheck size={32} /> : <Users size={32} />}
                                        </div>
                                        <div>
                                            <h3 className="text-3xl font-black tracking-tight uppercase break-all">
                                                {status.election?.name || 'Academic Election'}
                                            </h3>
                                            <p className="text-zinc-500 max-w-sm mx-auto md:mx-0 mt-2 leading-relaxed">
                                                {status.hasVoted
                                                    ? "Your participation is confirmed. Your encrypted ballot has been safely logged in the central repository."
                                                    : "Verify the candidates and select your department representative for the upcoming academic year."}
                                            </p>
                                        </div>
                                    </div>

                                    {status.hasVoted ? (
                                        <div className="flex flex-col items-center gap-3">
                                            <div className="flex items-center gap-3 bg-zinc-900/80 px-10 py-5 rounded-[28px] border border-emerald-500/20">
                                                <div className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-pulse shadow-[0_0_10px_rgba(16,185,129,0.5)]"></div>
                                                <span className="text-emerald-400 font-black text-xs uppercase tracking-widest">Vote Confirmed</span>
                                            </div>
                                            <p className="text-[10px] text-zinc-600 font-bold uppercase tracking-widest">Participation Logged</p>
                                        </div>
                                    ) : (
                                        <button
                                            onClick={() => setCurrentTab('candidates')}
                                            className="group bg-white text-black px-12 py-5 rounded-[24px] font-black uppercase text-xs tracking-[0.2em] hover:bg-zinc-200 transition-all flex items-center gap-4 active:scale-95 shadow-2xl shadow-white/5"
                                        >
                                            Open Ballot
                                            <ChevronRight size={18} className="group-hover:translate-x-1 transition-transform" />
                                        </button>
                                    )}
                                </div>
                            </div>
                        )}

                        {/* Dashboard Sub-Info */}
                        <div className="grid md:grid-cols-2 gap-6">
                            <div className="bg-zinc-900/40 border border-white/5 p-8 rounded-[32px] group hover:border-white/10 transition-all">
                                <div className="flex items-center gap-3 mb-6">
                                    <BookOpen size={20} className="text-zinc-600" />
                                    <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500">Voting Protocols</h4>
                                </div>
                                <ul className="space-y-4 text-sm text-zinc-500 font-medium">
                                    <li className="flex gap-4"><span className="text-zinc-700 font-bold">01</span> One unique vote allowed per election ID.</li>
                                    <li className="flex gap-4"><span className="text-zinc-700 font-bold">02</span> Ballots are anonymized via ID decoupling.</li>
                                </ul>
                            </div>

                            <div className="bg-zinc-900/40 border border-white/5 p-8 rounded-[32px] group hover:border-white/10 transition-all">
                                <div className="flex items-center gap-3 mb-6">
                                    <Bell size={20} className="text-zinc-600" />
                                    <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500">Live Logs</h4>
                                </div>
                                <div className="space-y-4">
                                    {notifications.length > 0 ? (
                                        notifications.map(n => (
                                            <div key={n.id} className="flex justify-between items-center text-[11px] font-bold uppercase tracking-tight">
                                                <span className={n.type === 'active' ? 'text-blue-500' : n.type === 'success' ? 'text-emerald-500' : 'text-zinc-500'}>{n.title}</span>
                                                <span className="text-zinc-800">{n.time}</span>
                                            </div>
                                        ))
                                    ) : (
                                        <p className="text-[11px] text-zinc-700 font-medium italic">No activity logs</p>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* VIEW: CANDIDATES */}
                {currentTab === 'candidates' && (
                    <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
                        <div className="text-center max-w-2xl mx-auto">
                            <h2 className="text-4xl font-black tracking-tighter mb-4">THE CANDIDATES</h2>
                            <p className="text-zinc-500 font-medium">Carefully review the candidate profiles before casting your final ballot.</p>
                        </div>

                        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
                            {candidates.map(candidate => (
                                <div key={candidate.id} className="group relative bg-zinc-900/50 border border-white/5 rounded-[40px] p-8 overflow-hidden hover:border-white/10 transition-all">
                                    <div className="relative z-10 flex flex-col items-center text-center">
                                        <div className="w-24 h-24 bg-zinc-800 rounded-[32px] border border-white/5 p-1 mb-6 shadow-2xl overflow-hidden group-hover:scale-105 transition-transform duration-500">
                                            <img
                                                src={
                                                    candidate.photo_url
                                                        ? (candidate.photo_url.startsWith('/uploads/')
                                                            ? candidate.photo_url
                                                            : `/uploads/${encodeURIComponent(candidate.photo_url)}`)
                                                        : `/api/utils/initials/${encodeURIComponent(candidate.name)}`
                                                }
                                                alt={`${candidate.name} profile picture`}
                                                className="rounded-[30px] w-full h-full object-cover"
                                                onError={(e) => {
                                                    // Fallback to initials if image fails to load
                                                    e.target.onerror = null; // Prevent infinite loop
                                                    e.target.src = `/api/utils/initials/${encodeURIComponent(candidate.name)}`;
                                                }}
                                            />
                                        </div>
                                        <span className="text-[10px] font-black uppercase tracking-[0.3em] text-blue-500 mb-2">{candidate.position}</span>
                                        <h4 className="text-xl font-black tracking-tight mb-2 uppercase">{candidate.name}</h4>
                                        <p className="text-sm text-zinc-600 leading-relaxed mb-8 px-2 break-words">"{candidate.description || 'Committed to campus development and student welfare.'}"</p>

                                        <button
                                            onClick={() => handleCastVote(candidate)}
                                            disabled={status.hasVoted || votingInProgress}
                                            className={`w-full py-5 rounded-[24px] font-black uppercase text-[10px] tracking-widest transition-all ${status.hasVoted
                                                ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/10'
                                                : 'bg-zinc-100 text-black hover:bg-white active:scale-95 shadow-2xl shadow-white/5'
                                                } disabled:opacity-50`}
                                        >
                                            {votingInProgress ? 'TRANSMITTING...' : status.hasVoted ? 'BALLOT CONFIRMED' : 'CAST VOTE'}
                                        </button>
                                    </div>
                                </div>
                            ))}

                            {candidates.length === 0 && (
                                <div className="col-span-full py-20 text-center opacity-30 italic font-medium">
                                    Fetching candidate registry from secure server...
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {/* VIEW: RESULTS */}
                {currentTab === 'results' && (
                    <div className="max-w-2xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                        <div className="text-center">
                            <h2 className="text-3xl font-black tracking-tighter uppercase flex items-center justify-center gap-4">
                                <Trophy className="text-yellow-500" size={32} /> {liveMetrics.electionActive ? 'Live Metrics' : 'Election Results'}
                            </h2>
                            <p className="text-zinc-500 text-sm mt-3 font-medium uppercase tracking-widest">
                                {liveMetrics.electionActive ? 'Real-time Participation Analytics' : 'Final Vote Count'}
                            </p>
                        </div>

                        {liveMetrics.electionActive ? (
                            <div className="bg-zinc-900/40 border border-white/5 p-10 rounded-[40px] space-y-8">
                                <div className="space-y-4">
                                    <div className="flex justify-between items-end">
                                        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500">Total Voter Engagement</p>
                                        <p className="text-3xl font-mono font-bold">{liveMetrics.engagementPercent}%</p>
                                    </div>
                                    <div className="h-3 w-full bg-zinc-950 rounded-full overflow-hidden border border-white/5">
                                        <div
                                            className="h-full bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 shadow-[0_0_20px_rgba(37,99,235,0.3)] transition-all duration-1000"
                                            style={{ width: `${liveMetrics.engagementPercent}%` }}
                                        ></div>
                                    </div>
                                </div>

                                <div className="pt-8 border-t border-white/5 grid grid-cols-2 gap-4">
                                    <div className="bg-zinc-950/50 p-6 rounded-3xl border border-white/5">
                                        <p className="text-[10px] font-black uppercase tracking-widest text-zinc-600 mb-1">Total Votes</p>
                                        <p className="text-xl font-bold">{liveMetrics.totalVotesCast.toLocaleString()}</p>
                                    </div>
                                    <div className="bg-zinc-950/50 p-6 rounded-3xl border border-white/5">
                                        <p className="text-[10px] font-black uppercase tracking-widest text-zinc-600 mb-1">Status</p>
                                        <p className="text-xl font-bold text-emerald-500 flex items-center gap-2">
                                            {liveMetrics.electionStatus}
                                            <span className="w-2 h-2 bg-emerald-500 rounded-full animate-ping"></span>
                                        </p>
                                    </div>
                                </div>
                            </div>
                        ) : resultsLoading ? (
                            <div className="py-20 flex flex-col items-center justify-center text-zinc-500">
                                <Loader2 className="animate-spin mb-4" size={32} />
                                <p className="text-xs uppercase tracking-widest font-bold">Retrieving Official Results...</p>
                            </div>
                        ) : resultsError ? (
                            <div className="p-12 rounded-[40px] border border-red-500/20 bg-red-500/5 text-center">
                                <div className="w-16 h-16 bg-red-500/10 rounded-3xl flex items-center justify-center mx-auto mb-6 text-red-500">
                                    <AlertCircle size={32} />
                                </div>
                                <h3 className="text-xl font-bold text-red-400">Unable to Load Results</h3>
                                <p className="text-zinc-500 max-w-sm mx-auto mt-2 text-sm">{resultsError}</p>
                                <button
                                    onClick={fetchElectionResults}
                                    className="mt-6 px-6 py-2 bg-red-500/10 text-red-400 rounded-xl text-xs font-bold uppercase tracking-widest hover:bg-red-500/20 transition-all"
                                >
                                    Try Again
                                </button>
                            </div>
                        ) : electionResults.length > 0 ? (
                            <div className="space-y-6">
                                {(() => {
                                    // Group results by position
                                    const groupedResults = electionResults.reduce((acc, result) => {
                                        if (result.candidate_name) {
                                            if (!acc[result.position_title]) {
                                                acc[result.position_title] = [];
                                            }
                                            acc[result.position_title].push(result);
                                        }
                                        return acc;
                                    }, {});

                                    return Object.entries(groupedResults).map(([position, candidates]) => (
                                        <div key={position} className="bg-zinc-900/40 border border-white/5 p-8 rounded-[40px]">
                                            <h3 className="text-xl font-black mb-6 uppercase tracking-tight">{position}</h3>
                                            <div className="space-y-3">
                                                {candidates.map((cand, idx) => (
                                                    <div
                                                        key={idx}
                                                        className="bg-zinc-950/50 border border-white/5 p-5 rounded-[28px] flex justify-between items-center hover:border-white/10 transition-all"
                                                    >
                                                        <div className="flex items-center gap-4">
                                                            {cand.photo_url && (
                                                                <img
                                                                    src={cand.photo_url}
                                                                    alt={cand.candidate_name}
                                                                    className="w-14 h-14 rounded-2xl object-cover border border-white/5"
                                                                />
                                                            )}
                                                            <span className="font-bold text-lg">{cand.candidate_name}</span>
                                                        </div>
                                                        <span className="text-2xl font-black text-zinc-300">
                                                            {cand.vote_count} votes
                                                        </span>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    ));
                                })()}
                            </div>
                        ) : (
                            <div className="p-12 rounded-[40px] border border-dashed border-zinc-800 bg-zinc-950/30 text-center">
                                <div className="w-16 h-16 bg-zinc-900 rounded-3xl flex items-center justify-center mx-auto mb-6">
                                    <AlertCircle className="text-zinc-700" size={32} />
                                </div>
                                <h3 className="text-xl font-bold text-zinc-500">No Active Election</h3>
                                <p className="text-zinc-600 max-w-sm mx-auto mt-2 text-sm">There are no upcoming elections or past results available at this time.</p>
                            </div>
                        )}
                    </div>
                )}

                {/* VIEW: PROFILE */}
                {currentTab === 'profile' && (
                    <div className="max-w-xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
                        <div className="bg-zinc-900/50 border border-white/5 p-10 rounded-[48px] text-center overflow-hidden relative">
                            <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 blur-[80px]"></div>

                            <div className="w-28 h-28 bg-zinc-800 rounded-[36px] mx-auto mb-8 flex items-center justify-center border border-white/5 shadow-2xl relative">
                                <User size={42} className="text-zinc-600" />
                                <div className="absolute -bottom-2 -right-2 w-8 h-8 bg-zinc-950 border border-white/10 rounded-xl flex items-center justify-center">
                                    <ShieldCheck size={16} className="text-blue-500" />
                                </div>
                            </div>

                            <div className="mb-1 flex items-center justify-center gap-3">
                                {editingName ? (
                                    <div className="flex flex-col items-center gap-3">
                                        <input
                                            type="text"
                                            value={newName}
                                            onChange={(e) => setNewName(e.target.value)}
                                            className="bg-zinc-950/50 border border-white/10 rounded-xl px-4 py-2 text-white font-black text-xl tracking-tight uppercase w-48 focus:outline-none focus:border-blue-500/50 text-center"
                                            autoFocus
                                            placeholder="USERNAME"
                                        />
                                        {/* Re-Auth Password Input */}
                                        <input
                                            type="password"
                                            value={passwordForUpdate}
                                            onChange={(e) => setPasswordForUpdate(e.target.value)}
                                            className="bg-zinc-950/50 border border-white/10 rounded-xl px-4 py-2 text-white text-sm w-48 focus:outline-none focus:border-blue-500/50 text-center"
                                            placeholder="PASSWORD"
                                        />

                                        <div className="flex gap-2">
                                            <button onClick={handleUpdateName} className="p-2 bg-emerald-500/20 text-emerald-500 rounded-lg hover:bg-emerald-500/30">
                                                <Save size={18} />
                                            </button>
                                            <button onClick={() => { setEditingName(false); setPasswordForUpdate(''); }} className="p-2 bg-red-500/20 text-red-500 rounded-lg hover:bg-red-500/30">
                                                <X size={18} />
                                            </button>
                                        </div>
                                    </div>
                                ) : (
                                    <>
                                        <h3 className="text-3xl font-black tracking-tight uppercase">{status.name || 'ADITHYAN K'}</h3>
                                        <button onClick={() => setEditingName(true)} className="text-zinc-600 hover:text-white transition-colors">
                                            <Edit2 size={16} />
                                        </button>
                                    </>
                                )}
                            </div>

                            <p className="text-zinc-600 font-bold text-xs uppercase tracking-widest mb-10">Register No : {status.registration_number || 'N/A'}</p>

                            <div className="space-y-4">
                                <button
                                    onClick={() => setShowProfileModal(true)}
                                    className="w-full py-5 bg-zinc-800 border border-white/5 text-zinc-400 rounded-[28px] font-black text-[10px] tracking-[0.3em] hover:bg-zinc-700 hover:text-white transition-all flex items-center justify-center gap-3 active:scale-95"
                                >
                                    <Lock size={16} />
                                    PASSWORD RESET
                                </button>

                                <button
                                    onClick={handleLogout}
                                    className="w-full py-5 bg-red-500/5 text-red-500/60 rounded-[28px] font-black text-[10px] tracking-[0.3em] hover:bg-red-500/10 hover:text-red-500 transition-all flex items-center justify-center gap-3 active:scale-95"
                                >
                                    <LogOut size={16} />
                                    TERMINATE SESSION
                                </button>
                            </div>
                        </div>
                    </div>
                )}

            </main>

            {/* GLOBAL FOOTER */}
            <footer className="mt-20 py-16 text-center border-t border-white/5">
                <div className="flex items-center justify-center gap-3 opacity-20 mb-3">
                    <div className="w-5 h-5 bg-white rounded-lg"></div>
                    <h1 className="font-bold text-xs tracking-widest uppercase">MRPC NODE</h1>
                </div>
                <p className="text-[9px] text-zinc-700 font-black uppercase tracking-[0.5em]">
                    Kuzhalmannam Node 2026
                </p>
            </footer>

            {/* VOTE RECORDED SUCCESS OVERLAY */}
            {showVoteSuccess && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center bg-zinc-950/90 backdrop-blur-xl animate-in fade-in duration-500">
                    <div className="bg-zinc-900 border border-white/10 p-12 rounded-[56px] text-center max-w-sm w-full shadow-2xl animate-in zoom-in-95 duration-500">
                        <div className="w-24 h-24 bg-emerald-500/10 text-emerald-500 rounded-full flex items-center justify-center mx-auto mb-8 shadow-[0_0_50px_rgba(16,185,129,0.2)]">
                            <CheckCircle size={56} className="animate-in slide-in-from-bottom-2 duration-700" />
                        </div>
                        <h3 className="text-3xl font-black text-white mb-3 uppercase tracking-tight">VOTE RECORDED</h3>
                        <p className="text-zinc-500 text-sm leading-relaxed font-medium">Your ballot has been successfully hashed and transmitted to the secure ledger.</p>
                    </div>
                </div>
            )}

            {/* PASSWORD RESET MODAL */}
            <VoterProfileModal
                isOpen={showProfileModal}
                onClose={() => setShowProfileModal(false)}
            />
        </div>
    );
};

export default VoterDashboard;
