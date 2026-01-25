/**
 * =====================================================
 * MODEL RESIDENTIAL POLYTECHNIC COLLEGE
 * Admin Dashboard
 * =====================================================
 * Features: CRUD for Positions, Candidates, Voters, Elections
 * =====================================================
 */

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ADMIN_ROUTE } from '../config/env';
import api from '../utils/api';
import { useIdleTimer } from '../utils/idleTimer';
import { formatDistanceToNow } from 'date-fns';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import ConfirmationModal from './ConfirmationModal';
import ProfileModal from './ProfileModal';
import StatusModal from './StatusModal';

const AdminDashboard = () => {
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState('positions');
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [loginData, setLoginData] = useState({ username: '', password: '' });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);

    // Global Delete Modal State
    const [deleteModal, setDeleteModal] = useState({
        isOpen: false,
        type: null,
        id: null,
        title: '',
        message: ''
    });

    // Global Status Modal State
    const [statusModal, setStatusModal] = useState({
        isOpen: false,
        title: '',
        message: '',
        type: 'info' // 'info' or 'error'
    });

    const showStatus = (title, message, type = 'info') => {
        setStatusModal({ isOpen: true, title, message, type });
    };

    // Refresh Trigger to reload tabs after actions
    const [refreshTrigger, setRefreshTrigger] = useState(0);

    // Auto-logout after 15 minutes
    useIdleTimer(() => {
        if (isAuthenticated) {
            handleLogout();
        }
    });

    const handleLogin = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const response = await api.post(`/${ADMIN_ROUTE}/login`, loginData);
            setIsAuthenticated(true);
        } catch (err) {
            setError(err.response?.data?.error || 'Login failed');
        } finally {
            setLoading(false);
        }
    };



    const handleLogout = async () => {
        try {
            await api.post(`/${ADMIN_ROUTE}/logout`);
        } catch (err) {
            // Ignore logout errors
        } finally {
            setIsAuthenticated(false);
            navigate('/');
        }
    };

    // Global Delete Handler
    const openDeleteModal = (type, id, title, message) => {
        setDeleteModal({
            isOpen: true,
            type,
            id,
            title,
            message
        });
    };

    const handleConfirmDelete = async () => {
        const { type, id } = deleteModal;
        if (!type || !id) return;

        try {
            if (type === 'position') {
                await api.delete(`/${ADMIN_ROUTE}/positions/${id}`);
            } else if (type === 'candidate') {
                await api.delete(`/${ADMIN_ROUTE}/candidates/${id}`);
            } else if (type === 'voter') {
                await api.delete(`/${ADMIN_ROUTE}/voters/${id}`);
            } else if (type === 'election') {
                await api.delete(`/${ADMIN_ROUTE}/elections/${id}`);
            } else if (type === 'start-election') {
                await api.post(`/${ADMIN_ROUTE}/elections/${id}/start`);
            } else if (type === 'stop-election') {
                await api.post(`/${ADMIN_ROUTE}/elections/${id}/stop`);
            }

            setRefreshTrigger(prev => prev + 1);
            setDeleteModal({ ...deleteModal, isOpen: false });
        } catch (err) {
            const errorMessage = err.response?.data?.error || `Failed to delete ${type}`;
            showStatus('Error', errorMessage, 'error');
            console.error(err);
        }
    };

    // Login Screen
    if (!isAuthenticated) {
        return (
            <div className="min-h-screen flex items-center justify-center px-4">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="w-full max-w-md"
                >
                    <div className="text-center mb-8">
                        <h1 className="text-4xl font-bold mb-2 text-gradient">Admin Portal</h1>
                        <p className="text-zinc-400">MRPC Voting System</p>
                    </div>

                    <div className="glass-card p-8">
                        <h2 className="text-2xl font-semibold mb-6">Admin Login</h2>

                        {error && (
                            <div className="bg-red-500/10 border border-red-500/30 text-red-400 px-4 py-3 rounded-xl mb-4">
                                {error}
                            </div>
                        )}

                        <form onSubmit={handleLogin} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium mb-2 text-zinc-300">
                                    Username
                                </label>
                                <input
                                    type="text"
                                    value={loginData.username}
                                    onChange={(e) => setLoginData({ ...loginData, username: e.target.value })}
                                    className="glass-input w-full"
                                    disabled={loading}
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-2 text-zinc-300">
                                    Password
                                </label>
                                <input
                                    type="password"
                                    value={loginData.password}
                                    onChange={(e) => setLoginData({ ...loginData, password: e.target.value })}
                                    className="glass-input w-full"
                                    disabled={loading}
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={loading}
                                className="btn-primary w-full h-12 flex items-center justify-center"
                            >
                                {loading ? <div className="spinner border-zinc-950"></div> : 'Sign In'}
                            </button>
                        </form>
                    </div>
                </motion.div>
            </div>
        );
    }

    // Dashboard Screen
    return (
        <div className="min-h-screen py-8 px-4">
            <div className="max-w-7xl mx-auto">


                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex justify-between items-center mb-8"
                >
                    <div>
                        <h1 className="text-3xl font-bold">Admin Dashboard</h1>
                        <p className="text-zinc-400 mt-1">Manage voting system</p>
                    </div>
                    <div className="flex gap-4 items-center">
                        <button onClick={() => setIsProfileModalOpen(true)} className="btn-secondary flex items-center gap-2">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                            </svg>
                            Profile
                        </button>
                        <button onClick={handleLogout} className="btn-secondary">
                            Logout
                        </button>
                    </div>
                </motion.div>

                {/* Tabs */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.2 }}
                    className="glass-card p-2 mb-8"
                >
                    <div className="flex flex-wrap gap-2">
                        {['positions', 'candidates', 'voters', 'elections', 'results'].map((tab) => (
                            <button
                                key={tab}
                                onClick={() => setActiveTab(tab)}
                                className={`px-6 py-3 rounded-xl font-medium transition-all capitalize ${activeTab === tab
                                    ? 'bg-white/15 text-white'
                                    : 'text-zinc-400 hover:text-white hover:bg-white/5'
                                    }`}
                            >
                                {tab}
                            </button>
                        ))}
                    </div>
                </motion.div>

                {/* Tab Content */}
                <AnimatePresence mode="wait">
                    <motion.div
                        key={activeTab}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        transition={{ duration: 0.3 }}
                    >
                        {activeTab === 'positions' && <PositionsTab openDeleteModal={openDeleteModal} refreshTrigger={refreshTrigger} showStatus={showStatus} />}
                        {activeTab === 'candidates' && <CandidatesTab openDeleteModal={openDeleteModal} refreshTrigger={refreshTrigger} showStatus={showStatus} />}
                        {activeTab === 'voters' && <VotersTab openDeleteModal={openDeleteModal} refreshTrigger={refreshTrigger} showStatus={showStatus} />}
                        {activeTab === 'elections' && <ElectionsTab openDeleteModal={openDeleteModal} refreshTrigger={refreshTrigger} showStatus={showStatus} />}
                        {activeTab === 'results' && <ResultsTab refreshTrigger={refreshTrigger} />}
                    </motion.div>
                </AnimatePresence>
            </div>
            <ConfirmationModal
                isOpen={deleteModal.isOpen}
                onClose={() => setDeleteModal({ ...deleteModal, isOpen: false })}
                onConfirm={handleConfirmDelete}
                title={deleteModal.title}
                message={deleteModal.message}
            />
            <ProfileModal
                isOpen={isProfileModalOpen}
                onClose={() => setIsProfileModalOpen(false)}
            />
            <StatusModal
                isOpen={statusModal.isOpen}
                onClose={() => setStatusModal({ ...statusModal, isOpen: false })}
                title={statusModal.title}
                message={statusModal.message}
                type={statusModal.type}
            />
        </div>
    );
};

// =====================================================
// POSITIONS TAB
// =====================================================
const PositionsTab = ({ openDeleteModal, refreshTrigger, showStatus }) => {
    const [positions, setPositions] = useState([]);
    const [formData, setFormData] = useState({ title: '', max_votes_allowed: 1, display_order: 0 });
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        fetchPositions();
    }, [refreshTrigger]);

    const fetchPositions = async () => {
        try {
            const response = await api.get(`/${ADMIN_ROUTE}/positions`);
            setPositions(response.data);
        } catch (err) {
            console.error('Failed to fetch positions');
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await api.post(`/${ADMIN_ROUTE}/positions`, formData);
            setFormData({ title: '', max_votes_allowed: 1, display_order: 0 });
            fetchPositions();
        } catch (err) {
            showStatus('Error', 'Failed to create position', 'error');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = (id) => {
        openDeleteModal('position', id, 'Delete Position', 'Are you sure you want to delete this position?');
    };

    return (
        <div className="space-y-6">
            {/* Create Form */}
            <div className="glass-card p-6">
                <h2 className="text-2xl font-semibold mb-4">Create Position</h2>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <input
                        type="text"
                        placeholder="Position Title (e.g., President)"
                        value={formData.title}
                        onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                        className="glass-input w-full"
                        required
                    />
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm text-zinc-400 mb-1">Total Vacancies</label>
                            <input
                                type="number"
                                placeholder="Total Vacancies"
                                value={formData.max_votes_allowed}
                                onChange={(e) => setFormData({ ...formData, max_votes_allowed: parseInt(e.target.value) })}
                                className="glass-input w-full"
                                min="1"
                            />
                        </div>
                        <div>
                            <label className="block text-sm text-zinc-400 mb-1">Display Priority</label>
                            <input
                                type="number"
                                placeholder="Display Order"
                                value={formData.display_order}
                                onChange={(e) => setFormData({ ...formData, display_order: parseInt(e.target.value) })}
                                className="glass-input w-full"
                            />
                        </div>
                    </div>
                    <button type="submit" disabled={loading} className="btn-primary w-full">
                        {loading ? 'Creating...' : 'Create Position'}
                    </button>
                </form>
            </div>

            {/* Positions List */}
            <div className="glass-card p-6">
                <h2 className="text-2xl font-semibold mb-4">Positions</h2>
                {positions.length === 0 ? (
                    <p className="text-zinc-400">No positions created yet</p>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="glass-table">
                            <thead>
                                <tr>
                                    <th>Title</th>
                                    <th>Max Votes</th>
                                    <th>Order</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {positions.map((pos) => (
                                    <tr key={pos.id}>
                                        <td>{pos.title}</td>
                                        <td>{pos.max_votes_allowed}</td>
                                        <td>{pos.display_order}</td>
                                        <td>
                                            <button
                                                onClick={() => handleDelete(pos.id)}
                                                className="text-red-400 hover:text-red-300"
                                            >
                                                Delete
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
};

// =====================================================
// CANDIDATES TAB
// =====================================================
const CandidatesTab = ({ openDeleteModal, refreshTrigger, showStatus }) => {
    const [candidates, setCandidates] = useState([]);
    const [positions, setPositions] = useState([]);
    const [elections, setElections] = useState([]);
    const [formData, setFormData] = useState({ name: '', bio: '', position_id: '', election_id: '', photo: null });
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        fetchData();
    }, [refreshTrigger]);

    const fetchData = async () => {
        try {
            const [candRes, posRes, elecRes] = await Promise.all([
                api.get(`/${ADMIN_ROUTE}/candidates`),
                api.get(`/${ADMIN_ROUTE}/positions`),
                api.get(`/${ADMIN_ROUTE}/elections`)
            ]);
            setCandidates(candRes.data);
            setPositions(posRes.data);
            setElections(elecRes.data);
        } catch (err) {
            console.error('Failed to fetch data');
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        // Check for duplicate candidate locally
        const isDuplicate = candidates.some(c =>
            c.name.trim().toLowerCase() === formData.name.trim().toLowerCase() &&
            c.position_id == formData.position_id &&
            c.election_id == formData.election_id
        );

        if (isDuplicate) {
            showStatus('Error', 'Candidate with this name already exists for the selected position', 'error');
            return;
        }

        setLoading(true);

        const formDataObj = new FormData();
        formDataObj.append('name', formData.name);
        formDataObj.append('bio', formData.bio);
        formDataObj.append('position_id', formData.position_id);
        formDataObj.append('election_id', formData.election_id);
        if (formData.photo) {
            formDataObj.append('photo', formData.photo);
        }

        try {
            await api.post(`/${ADMIN_ROUTE}/candidates`, formDataObj, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            setFormData({ name: '', bio: '', position_id: '', election_id: '', photo: null });
            fetchData();
        } catch (err) {
            showStatus('Error', 'Failed to create candidate', 'error');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = (id) => {
        openDeleteModal('candidate', id, 'Delete Candidate', 'Are you sure you want to delete this candidate?');
    };

    return (
        <div className="space-y-6">
            {/* Create Form */}
            <div className="glass-card p-6">
                <h2 className="text-2xl font-semibold mb-4">Add Candidate</h2>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <input
                        type="text"
                        placeholder="Candidate Name"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        className="glass-input w-full"
                        required
                        maxLength={50}
                    />
                    <textarea
                        placeholder="Bio (optional)"
                        value={formData.bio}
                        onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                        className="glass-input w-full h-24 resize-none"
                        maxLength={200}
                    />
                    <div className="grid grid-cols-2 gap-4">
                        <select
                            value={formData.position_id}
                            onChange={(e) => setFormData({ ...formData, position_id: e.target.value })}
                            className="glass-input w-full"
                            required
                        >
                            <option value="">Select Position</option>
                            {positions.map((pos) => (
                                <option key={pos.id} value={pos.id}>{pos.title}</option>
                            ))}
                        </select>
                        <select
                            value={formData.election_id}
                            onChange={(e) => setFormData({ ...formData, election_id: e.target.value })}
                            className="glass-input w-full"
                            required
                        >
                            <option value="">Select Election</option>
                            {elections.map((elec) => (
                                <option key={elec.id} value={elec.id}>{elec.name}</option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-2 text-zinc-300">
                            Photo (optional)
                        </label>
                        <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => setFormData({ ...formData, photo: e.target.files[0] })}
                            className="glass-input w-full"
                        />
                    </div>
                    <button type="submit" disabled={loading} className="btn-primary w-full">
                        {loading ? 'Adding...' : 'Add Candidate'}
                    </button>
                </form>
            </div>

            {/* Candidates Grid */}
            <div className="glass-card p-6">
                <h2 className="text-2xl font-semibold mb-4">Candidates</h2>
                {candidates.length === 0 ? (
                    <p className="text-zinc-400">No candidates added yet</p>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {candidates.map((cand) => (
                            <div key={cand.id} className="glass-card p-4">
                                {cand.photo_url && (
                                    <img
                                        src={cand.photo_url}
                                        alt={cand.name}
                                        className="w-20 h-20 rounded-full mx-auto mb-3 object-cover"
                                    />
                                )}
                                <h3 className="font-semibold text-center">{cand.name}</h3>
                                <p className="text-zinc-400 text-sm text-center">{cand.position_title}</p>
                                <button
                                    onClick={() => handleDelete(cand.id)}
                                    className="btn-danger w-full mt-3 text-sm py-2"
                                >
                                    Delete
                                </button>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

// =====================================================
// VOTERS TAB
// =====================================================
const VotersTab = ({ openDeleteModal, refreshTrigger, showStatus }) => {
    const [voters, setVoters] = useState([]);
    const [formData, setFormData] = useState({ registration_number: '', password: '' });
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        fetchVoters();
    }, [refreshTrigger]);

    const fetchVoters = async () => {
        try {
            const response = await api.get(`/${ADMIN_ROUTE}/voters`);
            setVoters(response.data);
        } catch (err) {
            console.error('Failed to fetch voters');
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await api.post(`/${ADMIN_ROUTE}/voters`, formData);
            setFormData({ registration_number: '', password: '' });
            fetchVoters();
        } catch (err) {
            showStatus('Error', err.response?.data?.error || 'Failed to add voter', 'error');
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteClick = (registration_number) => {
        openDeleteModal('voter', registration_number, 'Delete Voter', `Are you sure you want to delete voter ${registration_number}? This action cannot be undone.`);
    };

    return (
        <div className="space-y-6">
            {/* Create Form */}
            <div className="glass-card p-6">
                <h2 className="text-2xl font-semibold mb-4">Add Voter</h2>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <input
                        type="text"
                        placeholder="Registration Number (10 digits)"
                        value={formData.registration_number}
                        onChange={(e) => setFormData({ ...formData, registration_number: e.target.value.replace(/\D/g, '').slice(0, 10) })}
                        className="glass-input w-full"
                        required
                        pattern="[0-9]{10}"
                    />
                    <div className="space-y-2">
                        <input
                            type="password"
                            placeholder="Password"
                            value={formData.password}
                            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                            className="glass-input w-full"
                            required
                        />
                        {formData.password && (
                            <div className="flex flex-wrap gap-x-4 gap-y-1">
                                {[
                                    { label: '8+ chars', regex: /.{8,}/ },
                                    { label: 'Uppercase', regex: /[A-Z]/ },
                                    { label: 'Lowercase', regex: /[a-z]/ },
                                    { label: 'Number', regex: /[0-9]/ },
                                    { label: 'Special (!@#$%^&*)', regex: /[!@#$%^&*]/ }
                                ].map((rule, idx) => (
                                    <div key={idx} className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider font-bold">
                                        <div className={`w-1.5 h-1.5 rounded-full ${rule.regex.test(formData.password) ? 'bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)]' : 'bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.6)]'}`}></div>
                                        <span className={rule.regex.test(formData.password) ? 'text-green-500' : 'text-red-500'}>
                                            {rule.label}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                    <button type="submit" disabled={loading} className="btn-primary w-full">
                        {loading ? 'Adding...' : 'Add Voter'}
                    </button>
                </form>
            </div>

            {/* Voters List */}
            <div className="glass-card p-6">
                <h2 className="text-2xl font-semibold mb-4">Voters ({voters.length})</h2>
                {voters.length === 0 ? (
                    <p className="text-zinc-400">No voters added yet</p>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="glass-table">
                            <thead>
                                <tr>
                                    <th>Registration Number</th>
                                    <th>Status</th>
                                    <th>Created At</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {voters.map((voter) => (
                                    <tr key={voter.registration_number}>
                                        <td>{voter.registration_number}</td>
                                        <td>
                                            <span className={`px-2 py-1 rounded text-sm ${voter.status === 'Confirmed' ? 'bg-green-500/20 text-green-400' :
                                                voter.status === 'Processing' ? 'bg-yellow-500/20 text-yellow-400' :
                                                    'bg-zinc-500/20 text-zinc-400'
                                                }`}>
                                                {voter.status}
                                            </span>
                                        </td>
                                        <td>{new Date(voter.created_at).toLocaleString()}</td>
                                        <td>
                                            <button
                                                onClick={() => handleDeleteClick(voter.registration_number)}
                                                className="text-red-400 hover:text-red-300"
                                            >
                                                Delete
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div >
    );
};

// =====================================================
// ELECTIONS TAB
// =====================================================
const ElectionsTab = ({ openDeleteModal, refreshTrigger, showStatus }) => {
    const getCurrentDateTime = () => {
        const now = new Date();
        now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
        return now.toISOString().slice(0, 16);
    };

    const [elections, setElections] = useState([]);
    const [formData, setFormData] = useState({ name: '', start_date: new Date(), end_date: new Date() });
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        fetchElections();
    }, [refreshTrigger]);

    const fetchElections = async () => {
        try {
            const response = await api.get(`/${ADMIN_ROUTE}/elections`);
            setElections(response.data);
        } catch (err) {
            console.error('Failed to fetch elections');
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        // Format dates to ISO string for API
        const payload = {
            ...formData,
            start_date: formData.start_date.toISOString(),
            end_date: formData.end_date.toISOString()
        };

        try {
            await api.post(`/${ADMIN_ROUTE}/elections`, payload);
            setFormData({ name: '', start_date: new Date(), end_date: new Date() });
            fetchElections();
        } catch (err) {
            showStatus('Error', 'Failed to create election', 'error');
        } finally {
            setLoading(false);
        }
    };

    const handleStart = (id) => {
        openDeleteModal(
            'start-election',
            id,
            'Start Election?',
            'Are you sure you want to start this election? Voters will be able to begin casting their votes.'
        );
    };

    const handleStop = (id) => {
        openDeleteModal(
            'stop-election',
            id,
            'Stop Election?',
            'Are you sure you want to stop this election? Voters will no longer be able to cast votes.'
        );
    };

    const handleDelete = (id) => {
        openDeleteModal('election', id, 'Delete Election', 'Are you sure you want to delete this election?');
    };

    return (
        <div className="space-y-6">
            {/* Create Form */}
            <div className="glass-card p-6 relative z-50">
                <h2 className="text-2xl font-semibold mb-4">Create Election</h2>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <input
                        type="text"
                        placeholder="Election Name"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        className="glass-input w-full"
                        required
                        maxLength={50}
                    />
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm mb-2 text-zinc-300">Start Date</label>
                            <DatePicker
                                selected={formData.start_date}
                                onChange={(date) => setFormData({ ...formData, start_date: date })}
                                showTimeSelect
                                timeFormat="HH:mm"
                                timeIntervals={15}
                                dateFormat="MMMM d, yyyy h:mm aa"
                                className="glass-input w-full"
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-sm mb-2 text-zinc-300">End Date</label>
                            <DatePicker
                                selected={formData.end_date}
                                onChange={(date) => setFormData({ ...formData, end_date: date })}
                                showTimeSelect
                                timeFormat="HH:mm"
                                timeIntervals={15}
                                dateFormat="MMMM d, yyyy h:mm aa"
                                className="glass-input w-full"
                                required
                            />
                        </div>
                    </div>
                    <button type="submit" disabled={loading} className="btn-primary w-full">
                        {loading ? 'Creating...' : 'Create Election'}
                    </button>
                </form>
            </div>

            {/* Elections List */}
            <div className="glass-card p-6">
                <h2 className="text-2xl font-semibold mb-4">Elections</h2>
                {elections.length === 0 ? (
                    <p className="text-zinc-400">No elections created yet</p>
                ) : (
                    <div className="space-y-4">
                        {elections.map((elec) => (
                            <div key={elec.id} className="glass-card p-4 flex justify-between items-center">
                                <div>
                                    <h3 className="font-semibold text-lg">{elec.name}</h3>
                                    <p className="text-zinc-400 text-sm">
                                        {new Date(elec.start_date).toLocaleString()} - {new Date(elec.end_date).toLocaleString()}
                                    </p>
                                    <span className={`inline-block mt-2 px-3 py-1 rounded text-sm ${elec.is_active ? 'bg-green-500/20 text-green-400' : 'bg-zinc-500/20 text-zinc-400'
                                        }`}>
                                        {elec.is_active ? 'Active' : 'Inactive'}
                                    </span>
                                </div>
                                <div className="flex gap-2">
                                    {!elec.is_active ? (
                                        new Date() < new Date(elec.end_date) ? (
                                            <button onClick={() => handleStart(elec.id)} className="btn-primary px-4 py-2">
                                                Start
                                            </button>
                                        ) : (
                                            <span className="text-zinc-500 font-medium px-4 py-2 cursor-not-allowed">
                                                Expired
                                            </span>
                                        )
                                    ) : (
                                        <button onClick={() => handleStop(elec.id)} className="btn-danger px-4 py-2">
                                            Stop
                                        </button>
                                    )}
                                    <button
                                        onClick={() => handleDelete(elec.id)}
                                        className="text-red-400 hover:text-red-300 px-4 py-2"
                                    >
                                        Delete
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

// =====================================================
// RESULTS TAB
// =====================================================
const ResultsTab = () => {
    const [results, setResults] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        fetchResults();
    }, []);

    const fetchResults = async () => {
        try {
            const adminRoute = import.meta.env.VITE_ADMIN_ROUTE || 'Admin@MRPC';
            const response = await api.get(`/${adminRoute}/results`);
            setResults(response.data);
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to fetch results');
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return <div className="text-center text-zinc-400">Loading results...</div>;
    }

    if (error) {
        return (
            <div className="glass-card p-8 text-center">
                <div className="text-6xl mb-4">⚠️</div>
                <h2 className="text-2xl font-bold mb-2">Cannot View Results</h2>
                <p className="text-zinc-400">{error}</p>
            </div>
        );
    }

    // Group results by position (only positions with candidates)
    const groupedResults = results.reduce((acc, result) => {
        // Only create position group if there's an actual candidate
        if (result.candidate_name) {
            if (!acc[result.position_title]) {
                acc[result.position_title] = [];
            }
            acc[result.position_title].push(result);
        }
        return acc;
    }, {});

    return (
        <div className="space-y-6">
            <div className="glass-card p-6">
                <h2 className="text-2xl font-semibold mb-4">Election Results</h2>
                {Object.keys(groupedResults).length === 0 ? (
                    <p className="text-zinc-400">No results available</p>
                ) : (
                    <div className="space-y-8">
                        {Object.entries(groupedResults).map(([position, candidates]) => (
                            <div key={position}>
                                <h3 className="text-xl font-semibold mb-4">{position}</h3>
                                <div className="space-y-2">
                                    {candidates.map((cand, idx) => (
                                        <div
                                            key={idx}
                                            className="glass-card p-4 flex justify-between items-center"
                                        >
                                            <div className="flex items-center gap-4">
                                                {cand.photo_url && (
                                                    <img
                                                        src={cand.photo_url}
                                                        alt={cand.candidate_name}
                                                        className="w-12 h-12 rounded-full object-cover"
                                                    />
                                                )}
                                                <span className="font-medium">{cand.candidate_name}</span>
                                            </div>
                                            <span className="text-2xl font-bold text-zinc-300">
                                                {cand.vote_count} votes
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default AdminDashboard;
