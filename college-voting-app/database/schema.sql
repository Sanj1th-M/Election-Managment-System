-- =====================================================
-- MODEL RESIDENTIAL POLYTECHNIC COLLEGE
-- Secure Voting System Database Schema
-- =====================================================

-- Drop existing tables if they exist (for clean setup)
DROP TABLE IF EXISTS Votes CASCADE;
DROP TABLE IF EXISTS Candidates CASCADE;
DROP TABLE IF EXISTS Positions CASCADE;
DROP TABLE IF EXISTS Elections CASCADE;
DROP TABLE IF EXISTS Voters CASCADE;
DROP TABLE IF EXISTS Audit_Logs CASCADE;
DROP TABLE IF EXISTS Admins CASCADE;

-- =====================================================
-- TABLE: Admins
-- Purpose: Store admin user credentials
-- =====================================================
CREATE TABLE Admins (
    id SERIAL PRIMARY KEY,
    username VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(50) DEFAULT 'admin',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =====================================================
-- TABLE: Elections
-- Purpose: Manage election lifecycle
-- =====================================================
CREATE TABLE Elections (
    id SERIAL PRIMARY KEY,
    name VARCHAR(200) NOT NULL,
    start_date TIMESTAMP NOT NULL,
    end_date TIMESTAMP NOT NULL,
    is_active BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =====================================================
-- TABLE: Positions
-- Purpose: Define positions to be elected
-- =====================================================
CREATE TABLE Positions (
    id SERIAL PRIMARY KEY,
    title VARCHAR(100) NOT NULL,
    max_votes_allowed INTEGER DEFAULT 1,
    display_order INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =====================================================
-- TABLE: Candidates
-- Purpose: Store candidate information
-- =====================================================
CREATE TABLE Candidates (
    id SERIAL PRIMARY KEY,
    name VARCHAR(200) NOT NULL,
    bio TEXT,
    photo_url VARCHAR(500),
    position_id INTEGER NOT NULL,
    election_id INTEGER NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (position_id) REFERENCES Positions(id) ON DELETE CASCADE,
    FOREIGN KEY (election_id) REFERENCES Elections(id) ON DELETE CASCADE
);

-- =====================================================
-- TABLE: Voters
-- Purpose: Store voter registry with voting status
-- =====================================================
CREATE TYPE voter_status AS ENUM ('Not_Voted', 'Processing', 'Confirmed', 'Failed');

CREATE TABLE Voters (
    registration_number VARCHAR(10) PRIMARY KEY,
    password_hash VARCHAR(255) NOT NULL,
    status voter_status DEFAULT 'Not_Voted',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =====================================================
-- TABLE: Votes
-- Purpose: Store anonymous votes (SECRET BALLOT)
-- CRITICAL: NO voter_id column for anonymity
-- =====================================================
CREATE TABLE Votes (
    id SERIAL PRIMARY KEY,
    candidate_id INTEGER NOT NULL,
    position_id INTEGER NOT NULL,
    election_id INTEGER NOT NULL,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (candidate_id) REFERENCES Candidates(id) ON DELETE CASCADE,
    FOREIGN KEY (position_id) REFERENCES Positions(id) ON DELETE CASCADE,
    FOREIGN KEY (election_id) REFERENCES Elections(id) ON DELETE CASCADE
);

-- =====================================================
-- TABLE: Audit_Logs
-- Purpose: Immutable audit trail for admin actions
-- =====================================================
CREATE TABLE Audit_Logs (
    id SERIAL PRIMARY KEY,
    admin_user VARCHAR(100) NOT NULL,
    action TEXT NOT NULL,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =====================================================
-- INDEXES for Performance Optimization
-- =====================================================

-- CRITICAL: Index on registration_number for O(1) lookup
CREATE UNIQUE INDEX idx_voters_registration ON Voters(registration_number);

-- Index on foreign keys for faster joins
CREATE INDEX idx_candidates_position ON Candidates(position_id);
CREATE INDEX idx_candidates_election ON Candidates(election_id);
CREATE INDEX idx_votes_candidate ON Votes(candidate_id);
CREATE INDEX idx_votes_position ON Votes(position_id);
CREATE INDEX idx_votes_election ON Votes(election_id);

-- Index on election status for quick active election queries
CREATE INDEX idx_elections_active ON Elections(is_active);

-- =====================================================
-- SUCCESS MESSAGE
-- =====================================================
DO $$
BEGIN
    RAISE NOTICE 'Database schema created successfully!';
    RAISE NOTICE 'Tables created: Admins, Elections, Positions, Candidates, Voters, Votes, Audit_Logs';
    RAISE NOTICE 'Next step: Run triggers.sql to protect audit logs';
END $$;
