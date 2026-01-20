/**
 * =====================================================
 * MODEL RESIDENTIAL POLYTECHNIC COLLEGE
 * Voter Layout Component (Sidebar & Content Area)
 * =====================================================
 */

import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../utils/api';

const VoterLayout = ({ children }) => {
    const navigate = useNavigate();
    const location = useLocation();
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

    const handleLogout = async () => {
        try {
            await api.post('/voter/logout');
        } catch (err) {
            // Ignore logout errors
        } finally {
            navigate('/');
        }
    };

    const navItems = [
        { label: 'Active Election', path: '/active-election', icon: '🗳️' },
        // Add more items here if needed in the future
    ];

    return (
        <div className="min-h-screen bg-zinc-950 flex flex-col md:flex-row">
            {/* Mobile Header */}
            <div className="md:hidden flex items-center justify-between p-4 bg-zinc-900/50 backdrop-blur-lg border-b border-white/10 sticky top-0 z-50">
                <div className="flex items-center gap-3">
                    <button
                        onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                        className="p-2 hover:bg-white/5 rounded-lg transition-colors"
                    >
                        {isSidebarOpen ? (
                            <span className="text-2xl">✕</span>
                        ) : (
                            <div className="space-y-1.5">
                                <div className="w-6 h-0.5 bg-white"></div>
                                <div className="w-6 h-0.5 bg-white"></div>
                                <div className="w-6 h-0.5 bg-white"></div>
                            </div>
                        )}
                    </button>
                    <span className="font-bold text-lg tracking-tight">MRPC VOTING</span>
                </div>
                <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-sm">
                    👤
                </div>
            </div>

            {/* Sidebar Overlay (Mobile) */}
            <AnimatePresence>
                {isSidebarOpen && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setIsSidebarOpen(false)}
                        className="fixed inset-0 bg-black/80 backdrop-blur-md z-40 md:hidden"
                    />
                )}
            </AnimatePresence>

            {/* Sidebar */}
            <aside
                className={`fixed md:sticky top-0 left-0 h-screen w-72 bg-zinc-900/80 backdrop-blur-xl border-r border-white/5 z-50 flex flex-col transition-transform duration-300 md:translate-x-0 ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
                    }`}
            >
                {/* Sidebar Logo */}
                <div className="p-8 mb-4">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
                            <span className="text-xl">🗳️</span>
                        </div>
                        <h1 className="text-xl font-bold tracking-tight text-white">MRPC <span className="text-blue-500">VOTE</span></h1>
                    </div>
                    <div className="h-px w-full bg-gradient-to-r from-white/10 to-transparent"></div>
                </div>

                {/* Navigation Links */}
                <nav className="flex-1 px-4 space-y-1">
                    <p className="px-4 text-[10px] uppercase font-bold tracking-widest text-zinc-500 mb-4">Core Menu</p>
                    {navItems.map((item) => (
                        <button
                            key={item.path}
                            onClick={() => {
                                navigate(item.path);
                                setIsSidebarOpen(false);
                            }}
                            className={`w-full flex items-center gap-4 px-4 py-3.5 rounded-xl transition-all duration-200 group ${location.pathname === item.path
                                ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20'
                                : 'text-zinc-400 hover:bg-white/5 hover:text-white'
                                }`}
                        >
                            <span className={`text-lg ${location.pathname === item.path ? '' : 'grayscale group-hover:grayscale-0'} transition-all`}>
                                {item.icon}
                            </span>
                            <span className="font-medium">{item.label}</span>
                        </button>
                    ))}
                </nav>

                {/* Bottom Profile & Actions */}
                <div className="p-4 mt-auto">
                    <div className="bg-white/5 rounded-2xl p-4 border border-white/5 mb-4">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-zinc-700 to-zinc-600 flex items-center justify-center border border-white/10">
                                👤
                            </div>
                            <div>
                                <p className="text-sm font-bold text-white">Student Portal</p>
                                <p className="text-[10px] text-zinc-500">v2.4.0-stable</p>
                            </div>
                        </div>

                        <div className="space-y-1">
                            <button
                                onClick={() => setIsSidebarOpen(false)}
                                className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-zinc-400 hover:bg-white/5 hover:text-white transition-all text-sm group"
                            >
                                <span className="grayscale group-hover:grayscale-0 transition-all">📞</span>
                                <span>Support</span>
                            </button>
                            <button
                                onClick={handleLogout}
                                className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-red-400 hover:bg-red-500/10 transition-all text-sm group"
                            >
                                <span className="grayscale group-hover:grayscale-0 transition-all">🚪</span>
                                <span>Sign Out</span>
                            </button>
                        </div>
                    </div>
                </div>
            </aside>

            {/* Main Content Area */}
            <main className="flex-1 min-h-screen overflow-x-hidden relative">
                {/* Background Decoration */}
                <div className="fixed top-0 right-0 w-[500px] h-[500px] bg-blue-600/5 blur-[120px] rounded-full -z-10 pointer-events-none"></div>
                <div className="fixed bottom-0 left-[20%] w-[400px] h-[400px] bg-indigo-600/5 blur-[100px] rounded-full -z-10 pointer-events-none"></div>

                <div className="max-w-5xl mx-auto md:p-12 p-6 min-h-screen">
                    {children}
                </div>
            </main>
        </div>
    );
};

export default VoterLayout;
