-- =====================================================
-- MODEL RESIDENTIAL POLYTECHNIC COLLEGE
-- Database Migration 001: Initial Schema
-- =====================================================

-- 1. Admins Table
CREATE TABLE IF NOT EXISTS Admins (
    id SERIAL PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'admin',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    last_active TIMESTAMP WITH TIME ZONE
);

-- 2. Voters Table
CREATE TABLE IF NOT EXISTS Voters (
    registration_number VARCHAR(20) PRIMARY KEY,
    password_hash VARCHAR(255) NOT NULL,
    name VARCHAR(100),
    status VARCHAR(20) DEFAULT 'Registered' CHECK (status IN ('Registered', 'Processing', 'Confirmed', 'Failed')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    last_password_change TIMESTAMP WITH TIME ZONE
);

-- 3. Elections Table
CREATE TABLE IF NOT EXISTS Elections (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    start_date TIMESTAMP WITH TIME ZONE NOT NULL,
    end_date TIMESTAMP WITH TIME ZONE NOT NULL,
    is_active BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 4. Positions Table
CREATE TABLE IF NOT EXISTS Positions (
    id SERIAL PRIMARY KEY,
    title VARCHAR(100) NOT NULL,
    max_votes_allowed INTEGER DEFAULT 1 CHECK (max_votes_allowed > 0),
    display_order INTEGER DEFAULT 0
);

-- 5. Candidates Table
CREATE TABLE IF NOT EXISTS Candidates (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    bio TEXT,
    photo_url TEXT,
    position_id INTEGER REFERENCES Positions(id) ON DELETE CASCADE,
    election_id INTEGER REFERENCES Elections(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(name, position_id, election_id) -- Prevent duplicate candidates
);

-- 6. Votes Table (ANONYMOUS - No Voter ID)
CREATE TABLE IF NOT EXISTS Votes (
    id SERIAL PRIMARY KEY,
    candidate_id INTEGER REFERENCES Candidates(id) ON DELETE CASCADE,
    position_id INTEGER REFERENCES Positions(id) ON DELETE CASCADE,
    election_id INTEGER REFERENCES Elections(id) ON DELETE CASCADE,
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 7. Voter Participation (Tracks WHO voted, but not WHAT they voted for)
CREATE TABLE IF NOT EXISTS voter_participation (
    id SERIAL PRIMARY KEY,
    voter_registration_number VARCHAR(20) REFERENCES Voters(registration_number) ON DELETE CASCADE,
    election_id INTEGER REFERENCES Elections(id) ON DELETE CASCADE,
    voted_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(voter_registration_number, election_id) -- Prevent double voting
);

-- 8. Audit Logs
CREATE TABLE IF NOT EXISTS Audit_Logs (
    id SERIAL PRIMARY KEY,
    admin_user VARCHAR(50),
    action TEXT NOT NULL,
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    ip_address VARCHAR(45)
);

-- 9. Session Table (for connect-pg-simple)
CREATE TABLE IF NOT EXISTS "session" (
  "sid" varchar NOT NULL COLLATE "default" PRIMARY KEY,
  "sess" json NOT NULL,
  "expire" timestamp(6) NOT NULL
)
WITH (OIDS=FALSE);

CREATE INDEX IF NOT EXISTS "IDX_session_expire" ON "session" ("expire");
