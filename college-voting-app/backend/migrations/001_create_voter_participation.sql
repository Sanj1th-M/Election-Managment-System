-- =====================================================
-- MODEL RESIDENTIAL POLYTECHNIC COLLEGE
-- Migration: Create voter_participation table
-- Purpose: Track voter participation per election while
--          preserving vote anonymity
-- =====================================================

CREATE TABLE IF NOT EXISTS voter_participation (
  id SERIAL PRIMARY KEY,
  voter_registration_number VARCHAR(10) NOT NULL,
  election_id INTEGER NOT NULL REFERENCES elections(id) ON DELETE CASCADE,
  voted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(voter_registration_number, election_id)
);

-- Index for fast lookups when checking voter status
CREATE INDEX IF NOT EXISTS idx_voter_participation_lookup 
ON voter_participation(voter_registration_number, election_id);

-- Comments for documentation
COMMENT ON TABLE voter_participation IS 'Tracks which voters participated in which elections without storing their actual votes';
COMMENT ON COLUMN voter_participation.voter_registration_number IS 'References Voters table but not a foreign key to avoid cascading issues';
COMMENT ON COLUMN voter_participation.election_id IS 'Links to the specific election the voter participated in';
