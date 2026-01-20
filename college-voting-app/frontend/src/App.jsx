/**
 * =====================================================
 * MODEL RESIDENTIAL POLYTECHNIC COLLEGE
 * Main App Component with Routing
 * =====================================================
 */

import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ADMIN_ROUTE } from './config/env';
import ErrorBoundary from './components/ErrorBoundary';
import Login from './components/Login';
import VotingBallot from './components/VotingBallot';
import VoteSuccess from './components/VoteSuccess';
import AdminDashboard from './components/AdminDashboard';
import VoterLayout from './components/VoterLayout';
import VoterDashboard from './components/VoterDashboard';
import ActiveElection from './components/ActiveElection';
import ProtectedRoute from './components/ProtectedRoute';

function App() {
    return (
        <ErrorBoundary>
            <BrowserRouter>
                <Routes>
                    {/* Public Route */}
                    <Route path="/" element={<Login />} />

                    {/* Student Routes (Protected & Wrapped in Layout) */}
                    <Route path="/voter-dashboard" element={<ProtectedRoute><VoterLayout><VoterDashboard /></VoterLayout></ProtectedRoute>} />
                    <Route path="/active-election" element={<ProtectedRoute><VoterLayout><ActiveElection /></VoterLayout></ProtectedRoute>} />
                    <Route path="/vote" element={<ProtectedRoute><VoterLayout><VotingBallot /></VoterLayout></ProtectedRoute>} />
                    <Route path="/vote-success" element={<ProtectedRoute><VoterLayout><VoteSuccess /></VoterLayout></ProtectedRoute>} />

                    {/* Admin Route (Secret) */}
                    <Route path={`/${ADMIN_ROUTE}`} element={<AdminDashboard />} />

                    {/* Catch-all redirect */}
                    <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
            </BrowserRouter>
        </ErrorBoundary>
    );
}

export default App;
