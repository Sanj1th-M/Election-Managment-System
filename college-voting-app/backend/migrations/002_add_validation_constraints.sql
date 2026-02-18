-- =====================================================
-- MODEL RESIDENTIAL POLYTECHNIC COLLEGE
-- Database Migration 002: Validation Constraints & Security
-- =====================================================

-- 1. Ensure Voter Registration Number is Uppercase (Data consistency)
-- Note: We can't easily enforce this on existing data without cleanup, 
-- but we can add a check for new data if needed. 
-- For now, we'll rely on app logic for case, but let's add an index for speed.
CREATE INDEX IF NOT EXISTS idx_voters_reg_num ON Voters(registration_number);

-- 2. Performance Indexing for Anonymity & Speed
CREATE INDEX IF NOT EXISTS idx_votes_election ON Votes(election_id);
CREATE INDEX IF NOT EXISTS idx_votes_candidate ON Votes(candidate_id);
CREATE INDEX IF NOT EXISTS idx_participation_voter ON voter_participation(voter_registration_number);
CREATE INDEX IF NOT EXISTS idx_participation_election ON voter_participation(election_id);

-- 3. Prevent Negative IDs (Sanity Check)
ALTER TABLE Positions ADD CONSTRAINT check_pos_display_order_positive CHECK (display_order >= 0);

-- 4. Audit Log Integrity
-- Prevent modification of audit logs (This is a simplified approach, real immutability requires more)
-- Triggers would be needed for true enforcement, but we'll stick to standard constraints here.

-- 5. Candidate Photo URL validation (Basic check)
ALTER TABLE Candidates ADD CONSTRAINT check_photo_url_length CHECK (length(photo_url) > 5);

-- 6. Ensure Election Dates are valid
ALTER TABLE Elections ADD CONSTRAINT check_election_dates CHECK (end_date > start_date);
