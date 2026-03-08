/* eslint-disable */
/**
 * =====================================================
 * MODEL RESIDENTIAL POLYTECHNIC COLLEGE
 * Admin Dashboard
 * =====================================================
 * Features: CRUD for Positions, Candidates, Voters, Elections
 * =====================================================
 */

import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ADMIN_ROUTE } from '../config/env';
import api from '../utils/api';
import { useIdleTimer } from '../utils/idleTimer';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import ConfirmationModal from './ConfirmationModal';
import ProfileModal from './ProfileModal';
import StatusModal from './StatusModal';
import AntigravityBackground from './AntigravityBackground';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Download } from 'lucide-react';


const AdminDashboard = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('positions');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loginData, setLoginData] = useState({ username: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);

  // Global Delete Modal State
  const [deleteModal, setDeleteModal] = useState({
    isOpen: false,
    type: null,
    id: null,
    title: '',
    message: '',
  });

  // Global Status Modal State
  const [statusModal, setStatusModal] = useState({
    isOpen: false,
    title: '',
    message: '',
    type: 'info', // 'info' or 'error'
  });

  const showStatus = (title, message, type = 'info') => {
    setStatusModal({ isOpen: true, title, message, type });
  };

  // Refresh Trigger to reload tabs after actions
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  // Ref for the pill tab scroll strip
  const scrollRef = useRef(null);

  // Smoothly center the clicked tab within the scroll strip
  const centerTab = (e) => {
    const container = scrollRef.current;
    const tab = e.currentTarget;
    if (container && tab) {
      const scrollPos = tab.offsetLeft - (container.offsetWidth / 2) + (tab.offsetWidth / 2);
      container.scrollTo({ left: scrollPos, behavior: 'smooth' });
    }
  };

  // Auto-logout after 15 minutes
  useIdleTimer(() => {
    if (isAuthenticated) {
      handleLogout();
    }
  });

  const handleLogin = async e => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      await api.post(`/${ADMIN_ROUTE}/login`, loginData);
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
      message,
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
      <div className="min-h-screen flex items-center justify-center px-4 relative overflow-hidden bg-black font-['Inter']">
        <AntigravityBackground variant="digital" />
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-[550px] relative z-10 mb-24 md:mb-0"
        >

          <div className="w-full p-[70px_40px_90px] rounded-[24px] bg-black/40 border border-white/10 shadow-2xl relative">
            <h1 className="text-3xl mb-2 font-audiowide text-center uppercase text-shimmer">
              VOTING SYSTEM
            </h1>
            <h2 className="text-center text-zinc-500 font-bold tracking-widest uppercase text-sm mb-8">
              ADMIN LOGIN
            </h2>

            {error && (
              <div className="bg-red-500/10 border border-red-500/30 text-red-400 px-4 py-3 rounded-xl mb-4">
                {error}
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold mb-2 text-zinc-500 uppercase tracking-widest font-minimal">
                  Username
                </label>
                <input
                  type="text"
                  value={loginData.username}
                  onChange={e => setLoginData({ ...loginData, username: e.target.value })}
                  className="w-full bg-zinc-900/50 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-zinc-500 focus:outline-none focus:ring-1 focus:ring-white/20 transition-all"
                  disabled={loading}
                  maxLength={50}
                  placeholder="Enter username"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-2 text-zinc-500 uppercase tracking-widest font-minimal">
                  Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={loginData.password}
                    onChange={e => setLoginData({ ...loginData, password: e.target.value })}
                    className="w-full bg-zinc-900/50 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-zinc-500 focus:outline-none focus:ring-1 focus:ring-white/20 transition-all pr-12"
                    disabled={loading}
                    placeholder="Enter your password"
                    maxLength={100}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white transition-colors"
                  >
                    <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>
                      {showPassword ? 'visibility_off' : 'visibility'}
                    </span>
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full h-12 flex items-center justify-center bg-white text-black font-semibold rounded-xl mt-6 hover:bg-zinc-200 transition-colors"
              >
                {loading ? <div className="spinner border-zinc-950"></div> : 'Sign In'}
              </button>
            </form>
          </div>
        </motion.div >

        {/* Footer */}
        < div className="absolute bottom-32 md:bottom-10 left-0 w-full text-center text-zinc-500 text-sm z-20" >
          <p>© 2026 MODEL RESIDENTIAL POLYTECHNIC COLLEGE KUZHALMANNAM</p>
          <p className="mt-1">Election Management System</p>
        </div >
      </div >
    );
  }

  // Dashboard Screen
  return (
    <div className="min-h-screen py-8 px-4 relative bg-black">
      <AntigravityBackground variant="digital" />
      <div className="max-w-7xl mx-auto relative z-10">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex justify-between items-start mb-6 gap-3"
        >
          {/* Title + Live Status */}
          <div className="flex-1 min-w-0">
            <h1 className="text-2xl md:text-4xl font-audiowide text-shimmer">ADMIN DASHBOARD</h1>
            <p className="text-zinc-400 mt-1 text-sm md:text-base">Manage voting system</p>
          </div>
          {/* Desktop header buttons */}
          <div className="hidden md:flex gap-3 items-center shrink-0">
            <button
              onClick={() => setIsProfileModalOpen(true)}
              className="btn-secondary flex items-center gap-2"
            >
              <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>person</span>
              Profile
            </button>
            <button onClick={handleLogout} className="btn-secondary flex items-center gap-2">
              <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>logout</span>
              Logout
            </button>
          </div>
          {/* Mobile header buttons – icon only */}
          <div className="flex md:hidden gap-2 items-center shrink-0">
            <button
              onClick={() => setIsProfileModalOpen(true)}
              className="w-10 h-10 rounded-xl border border-white/10 flex items-center justify-center bg-zinc-900 hover:border-white/20 transition-all"
              aria-label="Profile"
            >
              <span className="material-symbols-outlined text-zinc-400" style={{ fontSize: '20px' }}>person</span>
            </button>
            <button
              onClick={handleLogout}
              className="w-10 h-10 rounded-xl border border-white/10 flex items-center justify-center bg-zinc-900 hover:border-red-500/30 text-zinc-400 hover:text-red-400 transition-all"
              aria-label="Logout"
            >
              <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>logout</span>
            </button>
          </div>
        </motion.div>

        {/* Compact Horizontal Pill Tab Bar */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="mb-6"
        >
          {/* Scrollable pill strip */}
          <div ref={scrollRef} className="flex overflow-x-auto whitespace-nowrap gap-2 pb-1 scrollbar-hide">
            {[
              { id: 'positions', label: 'Positions', icon: 'manage_accounts' },
              { id: 'candidates', label: 'Candidates', icon: 'groups' },
              { id: 'voters', label: 'Voters', icon: 'how_to_vote' },
              { id: 'elections', label: 'Elections', icon: 'ballot' },
              { id: 'results', label: 'Results', icon: 'bar_chart' },
            ].map(tab => (
              <button
                key={tab.id}
                onClick={(e) => { centerTab(e); setActiveTab(tab.id); }}
                className={`inline-flex items-center gap-2 px-5 py-2 rounded-full text-[11px] font-black uppercase tracking-widest font-audiowide transition-all duration-200 border shrink-0 ${activeTab === tab.id
                  ? 'bg-white text-black border-white shadow-[0_0_20px_rgba(255,255,255,0.25)]'
                  : 'bg-white/5 backdrop-blur-md border-white/10 text-zinc-400 hover:text-white hover:bg-white/10 hover:border-white/20'
                  }`}
              >
                <span className="material-symbols-outlined" style={{ fontSize: '16px', lineHeight: 1 }}>{tab.icon}</span>
                {tab.label}
              </button>
            ))}
          </div>
          {/* Thin accent rule below the strip */}
          <div className="mt-3 h-px bg-gradient-to-r from-white/10 via-white/5 to-transparent" />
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
            {activeTab === 'positions' && (
              <PositionsTab
                openDeleteModal={openDeleteModal}
                refreshTrigger={refreshTrigger}
                showStatus={showStatus}
              />
            )}
            {activeTab === 'candidates' && (
              <CandidatesTab
                openDeleteModal={openDeleteModal}
                refreshTrigger={refreshTrigger}
                showStatus={showStatus}
              />
            )}
            {activeTab === 'voters' && (
              <VotersTab
                openDeleteModal={openDeleteModal}
                refreshTrigger={refreshTrigger}
                showStatus={showStatus}
              />
            )}
            {activeTab === 'elections' && (
              <ElectionsTab
                openDeleteModal={openDeleteModal}
                refreshTrigger={refreshTrigger}
                showStatus={showStatus}
              />
            )}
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
      <ProfileModal isOpen={isProfileModalOpen} onClose={() => setIsProfileModalOpen(false)} />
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

  const handleSubmit = async e => {
    e.preventDefault();

    // Validation: Title must contain at least one letter
    if (!/[a-zA-Z]/.test(formData.title)) {
      showStatus('Error', 'Position title must contain at least one letter', 'error');
      return;
    }

    setLoading(true);
    try {
      await api.post(`/${ADMIN_ROUTE}/positions`, formData);
      setFormData({ title: '', max_votes_allowed: 1, display_order: 0 });
      fetchPositions();
    } catch (err) {
      showStatus('Error', err.response?.data?.error || 'Failed to create position', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = id => {
    openDeleteModal(
      'position',
      id,
      'Delete Position',
      'Are you sure you want to delete this position?'
    );
  };

  return (
    <div className="space-y-6">
      {/* Create Form */}
      <div className="glass-card p-4 md:p-6">
        <h2 className="text-xs uppercase font-black tracking-widest text-zinc-500 mb-3">Create Position</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="text"
            placeholder="Position Title (e.g., President)"
            value={formData.title}
            onChange={e => {
              // Strict Whitelist: Alphanumeric, spaces, &, -
              const val = e.target.value.replace(/[^a-zA-Z0-9\s&-]/g, '').slice(0, 100);
              setFormData({ ...formData, title: val });
            }}
            className="glass-input w-full"
            required
            maxLength={100}
            autoComplete="off"
            spellCheck="false"
          />
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-zinc-400 mb-1">Total Vacancies</label>
              <input
                type="number"
                placeholder="Total Vacancies"
                value={formData.max_votes_allowed}
                onChange={e => {
                  const val = e.target.value.replace(/[^0-9]/g, '').slice(0, 2);
                  setFormData({ ...formData, max_votes_allowed: val === '' ? '' : parseInt(val) });
                }}
                className="glass-input w-full"
                min="1"
                max="99"
                autoComplete="off"
                spellCheck="false"
                onKeyDown={e => {
                  if (['e', 'E', '+', '-', '.'].includes(e.key)) {
                    e.preventDefault();
                  }
                }}
              />
            </div>
            <div>
              <label className="block text-sm text-zinc-400 mb-1">Display Priority</label>
              <input
                type="number"
                placeholder="Display Order"
                value={formData.display_order}
                onChange={e => {
                  const val = e.target.value.replace(/[^0-9]/g, '').slice(0, 2);
                  setFormData({ ...formData, display_order: val === '' ? '' : parseInt(val) });
                }}
                className="glass-input w-full"
                min="0"
                max="99"
                autoComplete="off"
                spellCheck="false"
                onKeyDown={e => {
                  if (['e', 'E', '+', '-', '.'].includes(e.key)) {
                    e.preventDefault();
                  }
                }}
              />
            </div>
          </div>
          <button type="submit" disabled={loading} className="btn-primary w-full">
            {loading ? 'Creating...' : 'Create Position'}
          </button>
        </form>
      </div>

      {/* Positions List */}
      <div className="glass-card p-4 md:p-6">
        <h2 className="text-xs uppercase font-black tracking-widest text-zinc-500 mb-3">Positions</h2>
        {positions.length === 0 ? (
          <p className="text-zinc-400">No positions created yet</p>
        ) : (
          <div className="w-full overflow-x-auto">
            <table className="glass-table min-w-[600px]">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Max Votes</th>
                  <th>Order</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {positions.map(pos => (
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
  const [formData, setFormData] = useState({
    name: '',
    bio: '',
    position_id: '',
    election_id: '',
    photo: null,
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchData();
  }, [refreshTrigger]);

  const fetchData = async () => {
    try {
      const [candRes, posRes, elecRes] = await Promise.all([
        api.get(`/${ADMIN_ROUTE}/candidates`),
        api.get(`/${ADMIN_ROUTE}/positions`),
        api.get(`/${ADMIN_ROUTE}/elections`),
      ]);
      setCandidates(candRes.data);
      setPositions(posRes.data);
      setElections(elecRes.data);
    } catch (err) {
      console.error('Failed to fetch data');
    }
  };

  const handleSubmit = async e => {
    e.preventDefault();

    // Check for duplicate candidate locally
    const isDuplicate = candidates.some(
      c =>
        c.name.trim().toLowerCase() === formData.name.trim().toLowerCase() &&
        c.position_id == formData.position_id &&
        c.election_id == formData.election_id
    );

    if (isDuplicate) {
      showStatus(
        'Error',
        'Candidate with this name already exists for the selected position',
        'error'
      );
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
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setFormData({ name: '', bio: '', position_id: '', election_id: '', photo: null });
      fetchData();
    } catch (err) {
      showStatus('Error', err.response?.data?.error || 'Failed to create candidate', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = id => {
    openDeleteModal(
      'candidate',
      id,
      'Delete Candidate',
      'Are you sure you want to delete this candidate?'
    );
  };

  return (
    <div className="space-y-6">
      {/* Create Form */}
      <div className="glass-card p-4 md:p-6">
        <h2 className="text-xs uppercase font-black tracking-widest text-zinc-500 mb-3">Add Candidate</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="text"
            placeholder="Candidate Name"
            value={formData.name}
            onChange={e => setFormData({ ...formData, name: e.target.value })}
            className="glass-input w-full"
            required
            maxLength={50}
          />
          <textarea
            placeholder="Bio (optional)"
            value={formData.bio}
            onChange={e => setFormData({ ...formData, bio: e.target.value })}
            className="glass-input w-full h-24 resize-none"
            maxLength={200}
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <select
              value={formData.position_id}
              onChange={e => setFormData({ ...formData, position_id: e.target.value })}
              className="glass-input w-full"
              required
            >
              <option value="">Select Position</option>
              {positions.map(pos => (
                <option key={pos.id} value={pos.id}>
                  {pos.title}
                </option>
              ))}
            </select>
            <select
              value={formData.election_id}
              onChange={e => setFormData({ ...formData, election_id: e.target.value })}
              className="glass-input w-full"
              required
            >
              <option value="">Select Election</option>
              {elections.map(elec => (
                <option key={elec.id} value={elec.id}>
                  {elec.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-2 text-zinc-300">Photo (optional)</label>
            <input
              type="file"
              accept="image/*"
              onChange={e => setFormData({ ...formData, photo: e.target.files[0] })}
              className="glass-input w-full"
            />
          </div>
          <button type="submit" disabled={loading} className="btn-primary w-full">
            {loading ? 'Adding...' : 'Add Candidate'}
          </button>
        </form>
      </div>

      {/* Candidates Grid */}
      <div className="glass-card p-4 md:p-6">
        <h2 className="text-xs uppercase font-black tracking-widest text-zinc-500 mb-3">Candidates</h2>
        {candidates.length === 0 ? (
          <p className="text-zinc-400">No candidates added yet</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {candidates.map(cand => (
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
  const [showPassword, setShowPassword] = useState(false);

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

  const handleSubmit = async e => {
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

  const handleDeleteClick = registration_number => {
    openDeleteModal(
      'voter',
      registration_number,
      'Delete Voter',
      `Are you sure you want to delete voter ${registration_number}? This action cannot be undone.`
    );
  };

  return (
    <div className="space-y-6">
      {/* Create Form */}
      <div className="glass-card p-4 md:p-6">
        <h2 className="text-xs uppercase font-black tracking-widest text-zinc-500 mb-3">Add Voter</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="text"
            placeholder="Registration Number (10 digits)"
            value={formData.registration_number}
            onChange={e =>
              setFormData({
                ...formData,
                registration_number: e.target.value.replace(/\D/g, '').slice(0, 10),
              })
            }
            className="glass-input w-full"
            required
            pattern="[0-9]{10}"
          />
          <div className="space-y-2">
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="Password"
                value={formData.password}
                onChange={e => setFormData({ ...formData, password: e.target.value })}
                className="glass-input w-full pr-10"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(prev => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-200 transition-colors focus:outline-none"
                tabIndex={-1}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>
                  {showPassword ? 'visibility_off' : 'visibility'}
                </span>
              </button>
            </div>
            {formData.password && (
              <div className="flex flex-wrap gap-x-4 gap-y-1">
                {[
                  { label: '8+ chars', regex: /.{8,}/ },
                  { label: 'Uppercase', regex: /[A-Z]/ },
                  { label: 'Lowercase', regex: /[a-z]/ },
                  { label: 'Number', regex: /[0-9]/ },
                  { label: 'Special (!@#$%^&*)', regex: /[!@#$%^&*]/ },
                ].map((rule, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider font-bold"
                  >
                    <div
                      className={`w-1.5 h-1.5 rounded-full ${rule.regex.test(formData.password) ? 'bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)]' : 'bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.6)]'}`}
                    ></div>
                    <span
                      className={
                        rule.regex.test(formData.password) ? 'text-green-500' : 'text-red-500'
                      }
                    >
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
      <div className="glass-card p-4 md:p-6">
        <h2 className="text-xs uppercase font-black tracking-widest text-zinc-500 mb-3">Voters ({voters.length})</h2>
        {voters.length === 0 ? (
          <p className="text-zinc-400">No voters added yet</p>
        ) : (
          <div className="w-full overflow-x-auto">
            <table className="glass-table min-w-[600px]">
              <thead>
                <tr>
                  <th>Registration Number</th>
                  <th>Status</th>
                  <th>Created At</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {voters.map(voter => (
                  <tr key={voter.registration_number}>
                    <td>{voter.registration_number}</td>
                    <td>
                      <span
                        className={`px-2 py-1 rounded text-sm ${voter.status === 'Confirmed'
                          ? 'bg-green-500/20 text-green-400'
                          : voter.status === 'Processing'
                            ? 'bg-yellow-500/20 text-yellow-400'
                            : 'bg-zinc-500/20 text-zinc-400'
                          }`}
                      >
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
    </div>
  );
};

// =====================================================
// ELECTIONS TAB
// =====================================================
const ElectionsTab = ({ openDeleteModal, refreshTrigger, showStatus }) => {
  const [elections, setElections] = useState([]);
  const [formData, setFormData] = useState({
    name: '',
    start_date: new Date(),
    end_date: new Date(),
  });
  const [loading, setLoading] = useState(false);
  const [isMobile, setIsMobile] = useState(() => window.matchMedia('(max-width: 767px)').matches);

  // Convert Date → "YYYY-MM-DDTHH:MM" for datetime-local input
  const toDatetimeLocal = (date) => {
    if (!date) return '';
    const d = new Date(date);
    const pad = n => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  };

  // Convert datetime-local string → Date
  const fromDatetimeLocal = (str) => str ? new Date(str) : new Date();

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)');
    const handler = (e) => setIsMobile(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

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

  const handleSubmit = async e => {
    e.preventDefault();
    setLoading(true);

    // Format dates to ISO string for API
    const payload = {
      ...formData,
      start_date: formData.start_date.toISOString(),
      end_date: formData.end_date.toISOString(),
    };

    try {
      await api.post(`/${ADMIN_ROUTE}/elections`, payload);
      setFormData({ name: '', start_date: new Date(), end_date: new Date() });
      fetchElections();
    } catch (err) {
      showStatus('Error', err.response?.data?.error || 'Failed to create election', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleStart = id => {
    openDeleteModal(
      'start-election',
      id,
      'Start Election?',
      'Are you sure you want to start this election? Voters will be able to begin casting their votes.'
    );
  };


  const handleDelete = id => {
    openDeleteModal(
      'election',
      id,
      'Delete Election',
      'Are you sure you want to delete this election?'
    );
  };

  return (
    <div className="space-y-6">
      {/* Create Form */}
      <div className="glass-card p-4 md:p-6 relative z-50">
        <h2 className="text-xs uppercase font-black tracking-widest text-zinc-500 mb-3">Create Election</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="text"
            placeholder="Election Name"
            value={formData.name}
            onChange={e => setFormData({ ...formData, name: e.target.value })}
            className="glass-input w-full"
            required
            maxLength={50}
          />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm mb-2 text-zinc-300">Start Date</label>
              {isMobile ? (
                <input
                  type="datetime-local"
                  value={toDatetimeLocal(formData.start_date)}
                  onChange={e => setFormData({ ...formData, start_date: fromDatetimeLocal(e.target.value) })}
                  className="glass-input w-full"
                  required
                />
              ) : (
                <DatePicker
                  selected={formData.start_date}
                  onChange={date => setFormData({ ...formData, start_date: date })}
                  showTimeSelect
                  timeFormat="HH:mm"
                  timeIntervals={15}
                  dateFormat="MMMM d, yyyy h:mm aa"
                  className="glass-input w-full"
                  required
                />
              )}
            </div>
            <div>
              <label className="block text-sm mb-2 text-zinc-300">End Date</label>
              {isMobile ? (
                <input
                  type="datetime-local"
                  value={toDatetimeLocal(formData.end_date)}
                  onChange={e => setFormData({ ...formData, end_date: fromDatetimeLocal(e.target.value) })}
                  className="glass-input w-full"
                  required
                />
              ) : (
                <DatePicker
                  selected={formData.end_date}
                  onChange={date => setFormData({ ...formData, end_date: date })}
                  showTimeSelect
                  timeFormat="HH:mm"
                  timeIntervals={15}
                  dateFormat="MMMM d, yyyy h:mm aa"
                  className="glass-input w-full"
                  required
                />
              )}
            </div>
          </div>
          <button type="submit" disabled={loading} className="btn-primary w-full">
            {loading ? 'Creating...' : 'Create Election'}
          </button>
        </form>
      </div>

      {/* Elections List */}
      <div className="glass-card p-4 md:p-6">
        <h2 className="text-xs uppercase font-black tracking-widest text-zinc-500 mb-3">Elections</h2>
        {elections.length === 0 ? (
          <p className="text-zinc-400">No elections created yet</p>
        ) : (
          <div className="space-y-4">
            {elections.map(elec => (
              <div key={elec.id} className="glass-card p-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                <div>
                  <h3 className="font-semibold text-lg">{elec.name}</h3>
                  <p className="text-zinc-400 text-sm">
                    {new Date(elec.start_date).toLocaleString()} -{' '}
                    {new Date(elec.end_date).toLocaleString()}
                  </p>
                  <span
                    className={`inline-block mt-2 px-3 py-1 rounded text-sm ${elec.is_active
                      ? 'bg-green-500/20 text-green-400'
                      : 'bg-zinc-500/20 text-zinc-400'
                      }`}
                  >
                    {elec.is_active ? 'Active' : 'Inactive'}
                  </span>
                </div>
                <div className="flex gap-2">
                  {!elec.is_active ? (
                    new Date() < new Date(elec.end_date) ? (
                      <button
                        onClick={() => handleStart(elec.id)}
                        className="btn-primary px-4 py-2"
                      >
                        Start
                      </button>
                    ) : (
                      <span className="text-zinc-500 font-medium px-4 py-2 cursor-not-allowed">
                        Expired
                      </span>
                    )
                  ) : (
                    <span className="text-emerald-500 font-medium px-4 py-2">
                      Running
                    </span>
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
  const [pdfLoading, setPdfLoading] = useState(false);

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

  const handleExportPDF = async () => {
    setPdfLoading(true);
    try {
      const adminRoute = import.meta.env.VITE_ADMIN_ROUTE || 'Admin@MRPC';
      const response = await api.get(`/${adminRoute}/export-results`);
      const { metadata, results: exportData } = response.data;

      // ── Format IST export timestamp ──────────────────────────────────────
      const exportDate = new Date(metadata.exportedAt).toLocaleString('en-IN', {
        timeZone: 'Asia/Kolkata',
        day: '2-digit',
        month: 'long',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
      });

      // ── Initialise PDF (A4, portrait) ────────────────────────────────────
      const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
      const pageW = doc.internal.pageSize.getWidth();
      const pageH = doc.internal.pageSize.getHeight();
      const margin = 14;
      let curY = margin;

      // ── Watermark (drawn first so it sits behind everything) ─────────────
      doc.saveGraphicsState();
      doc.setGState(new doc.GState({ opacity: 0.06 }));
      doc.setFontSize(52);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(180, 180, 180);
      doc.text('OFFICIAL RECORD', pageW / 2, pageH / 2, {
        align: 'center',
        angle: 45,
        renderingMode: 'fill',
      });
      doc.restoreGraphicsState();

      // ── Header block ─────────────────────────────────────────────────────
      // Top rule
      doc.setDrawColor(80, 80, 80);
      doc.setLineWidth(0.6);
      doc.line(margin, curY, pageW - margin, curY);
      curY += 5;

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(13);
      doc.setTextColor(255, 255, 255);
      // Use dark fill for the header area
      doc.setFillColor(24, 24, 27);
      doc.rect(0, 0, pageW, curY + 22, 'F');

      // Re-draw on dark background
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(14);
      doc.setFont('helvetica', 'bold');
      doc.text('Model Residential Polytechnic College, Kuzhalmannam', pageW / 2, 12, { align: 'center' });

      doc.setFontSize(10);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(180, 180, 200);
      doc.text('Department of Computer Engineering', pageW / 2, 19, { align: 'center' });

      doc.setFontSize(9);
      doc.setTextColor(140, 140, 160);
      doc.text('Election Results — Official Declaration', pageW / 2, 25, { align: 'center' });

      curY = 33;

      // Bottom rule of header
      doc.setDrawColor(60, 60, 70);
      doc.setLineWidth(0.4);
      doc.line(margin, curY, pageW - margin, curY);
      curY += 6;

      // ── Metadata row ─────────────────────────────────────────────────────
      doc.setFontSize(8.5);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(200, 200, 210);
      doc.text(`Election Year: 2026`, margin, curY);
      doc.text(`Export Date/Time (IST): ${exportDate}`, pageW / 2, curY, { align: 'center' });
      doc.text(`Admin ID: ${metadata.adminId}`, pageW - margin, curY, { align: 'right' });
      curY += 8;

      // Thin separator
      doc.setDrawColor(50, 50, 60);
      doc.line(margin, curY, pageW - margin, curY);
      curY += 6;

      // ── Results table ─────────────────────────────────────────────────────
      const tableRows = exportData.map(row => [
        row.position_title,
        row.candidate_name,
        String(row.vote_count),
        row.percentage !== null ? `${row.percentage}%` : '0%',
      ]);

      autoTable(doc, {
        startY: curY,
        margin: { left: margin, right: margin },
        head: [['Position', 'Candidate Name', 'Total Votes', 'Percentage']],
        body: tableRows,
        styles: {
          font: 'helvetica',
          fontSize: 9,
          textColor: [220, 220, 230],
          fillColor: [18, 18, 22],
          lineColor: [50, 50, 60],
          lineWidth: 0.3,
          cellPadding: 3.5,
        },
        headStyles: {
          fillColor: [24, 24, 27],
          textColor: [255, 255, 255],
          fontStyle: 'bold',
          fontSize: 9.5,
          halign: 'center',
          lineColor: [70, 70, 80],
          lineWidth: 0.5,
        },
        alternateRowStyles: {
          fillColor: [26, 26, 32],
        },
        columnStyles: {
          0: { cellWidth: 48, fontStyle: 'bold', textColor: [200, 200, 220] },
          1: { cellWidth: 'auto' },
          2: { cellWidth: 28, halign: 'center' },
          3: { cellWidth: 28, halign: 'center', textColor: [160, 210, 160] },
        },
        didDrawPage: (data) => {
          // Page number footer
          const pg = data.pageNumber;
          const tot = doc.internal.getNumberOfPages();
          doc.setFontSize(7.5);
          doc.setTextColor(100, 100, 110);
          doc.text(`Page ${pg} of ${tot}`, pageW - margin, pageH - 6, { align: 'right' });
          doc.text('MRPC Election Management System', margin, pageH - 6);
        },
      });

      // ── Signature section ─────────────────────────────────────────────────
      const sigY = doc.lastAutoTable.finalY + 14;

      // Only draw on current page if space allows
      if (sigY + 30 < pageH - 10) {
        doc.setDrawColor(70, 70, 80);
        doc.setLineWidth(0.3);
        doc.line(margin, sigY, pageW - margin, sigY);

        doc.setFontSize(8);
        doc.setFont('helvetica', 'italic');
        doc.setTextColor(120, 120, 130);
        doc.text(
          'This document is an official declaration of election results. Any alteration is a punishable offence.',
          pageW / 2, sigY + 5, { align: 'center' }
        );

        // Signature lines
        const sigLineY = sigY + 20;
        const leftSigX = margin + 20;
        const rightSigX = pageW - margin - 55;
        const sigLineLen = 55;

        doc.setDrawColor(90, 90, 100);
        doc.setLineWidth(0.5);
        doc.line(leftSigX, sigLineY, leftSigX + sigLineLen, sigLineY);
        doc.line(rightSigX, sigLineY, rightSigX + sigLineLen, sigLineY);

        doc.setFontSize(7.5);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(140, 140, 150);
        doc.text('Returning Officer', leftSigX + sigLineLen / 2, sigLineY + 4, { align: 'center' });
        doc.text('HOD, Dept. of Computer Engineering', rightSigX + sigLineLen / 2, sigLineY + 4, { align: 'center' });
      }

      // ── Digital verification line ─────────────────────────────────────────
      const lastPage = doc.internal.getNumberOfPages();
      doc.setPage(lastPage);
      doc.setFontSize(7);
      doc.setTextColor(70, 70, 80);
      doc.setFont('helvetica', 'italic');
      doc.text(
        `Digital Verification: Generated by MRPC-EMS v1.0 | Admin: ${metadata.adminId} | ${exportDate} IST`,
        pageW / 2, pageH - 10, { align: 'center' }
      );

      // ── Save ─────────────────────────────────────────────────────────────
      doc.save('MRPC_Election_Results_2026.pdf');
    } catch (err) {
      console.error('PDF export failed:', err);
      alert(err.response?.data?.error || 'Failed to generate PDF. Please try again.');
    } finally {
      setPdfLoading(false);
    }
  };

  if (loading) {
    return <div className="text-center text-zinc-400">Loading results...</div>;
  }

  if (error) {
    return (
      <div className="glass-card p-8 text-center">
        <span className="material-symbols-outlined text-zinc-500 mb-4" style={{ fontSize: '48px' }}>warning</span>
        <h2 className="text-2xl font-bold mb-2 uppercase">Cannot View Results</h2>
        <p className="text-zinc-400">{error}</p>
      </div>
    );
  }

  // Group results by position (only positions with candidates)
  const groupedResults = results.reduce((acc, result) => {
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
      <div className="glass-card p-4 md:p-6">
        <h2 className="text-xs uppercase font-black tracking-widest text-zinc-500 mb-3">Election Results</h2>
        {Object.keys(groupedResults).length === 0 ? (
          <p className="text-zinc-400">No results available</p>
        ) : (
          <div className="space-y-8">
            {Object.entries(groupedResults).map(([position, candidates]) => (
              <div key={position}>
                <h3 className="text-xl font-semibold mb-4">{position}</h3>
                <div className="space-y-2">
                  {candidates.map((cand, idx) => (
                    <div key={idx} className="glass-card p-4 flex justify-between items-center">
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

        {/* Download Official Results button — bottom-right, glassmorphic */}
        <div className="flex justify-end mt-8">
          <button
            id="download-results-pdf"
            onClick={handleExportPDF}
            disabled={pdfLoading || results.length === 0}
            className="bg-white/10 hover:bg-white text-white hover:text-black border border-white/20 px-6 py-3 rounded-2xl backdrop-blur-md transition-all duration-200 font-black flex items-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <Download size={18} />
            {pdfLoading ? 'Generating PDF...' : 'Download Official Results'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
