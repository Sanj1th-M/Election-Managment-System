/**
 * =====================================================
 * MODEL RESIDENTIAL POLYTECHNIC COLLEGE
 * Main App Component with Routing
 * =====================================================
 */

import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ADMIN_ROUTE } from './config/env';
import ErrorBoundary from './components/ErrorBoundary';
import LandingPage from './components/LandingPage';
import Login from './components/Login';
import VotingBallot from './components/VotingBallot';
import VoteSuccess from './components/VoteSuccess';
import AdminDashboard from './components/AdminDashboard';
import VoterLayout from './components/VoterLayout';
import VoterDashboard from './components/VoterDashboard';
import ActiveElection from './components/ActiveElection';
import ProtectedRoute from './components/ProtectedRoute';
import PublicRoute from './components/PublicRoute';

function App() {
    return (
        <ErrorBoundary>
            <BrowserRouter>
                <Routes>
                    {/* Landing Page - First page users see */}
                    <Route path="/" element={<LandingPage />} />

                    {/* Login Route - Redirects to dashboard if authenticated */}
                    <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />

                    {/* Student Routes (Protected & Wrapped in Layout) */}
                    <Route path="/voter-dashboard" element={<ProtectedRoute><VoterLayout><VoterDashboard /></VoterLayout></ProtectedRoute>} />
                    <Route path="/active-election" element={<ProtectedRoute><VoterLayout><ActiveElection /></VoterLayout></ProtectedRoute>} />
                    <Route path="/vote" element={<ProtectedRoute><VoterLayout><VotingBallot /></VoterLayout></ProtectedRoute>} />
                    <Route path="/vote-success" element={<ProtectedRoute><VoterLayout><VoteSuccess /></VoterLayout></ProtectedRoute>} />

                    {/* Admin Route (Secret) */}
                    <Route path={`/${ADMIN_ROUTE}`} element={<AdminDashboard />} />

                    {/* Catch-all redirect - Invalid routes go to voter dashboard */}
                    <Route path="*" element={<Navigate to="/voter-dashboard" replace />} />
                </Routes>
            </BrowserRouter>
        </ErrorBoundary>
    );
}

export default App;
