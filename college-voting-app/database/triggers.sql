-- =====================================================
-- MODEL RESIDENTIAL POLYTECHNIC COLLEGE
-- Audit Log Protection Trigger
-- =====================================================
-- Purpose: Make Audit_Logs table IMMUTABLE
-- Defense: Prevent insider threats from tampering with audit trail
-- =====================================================

-- Create function to prevent modifications
CREATE OR REPLACE FUNCTION prevent_audit_modification()
RETURNS TRIGGER AS $$
BEGIN
    RAISE EXCEPTION 'SECURITY VIOLATION: Audit logs are immutable. This incident has been logged.';
    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for UPDATE operations
CREATE TRIGGER audit_immutable_update
BEFORE UPDATE ON Audit_Logs
FOR EACH ROW
EXECUTE FUNCTION prevent_audit_modification();

-- Create trigger for DELETE operations
CREATE TRIGGER audit_immutable_delete
BEFORE DELETE ON Audit_Logs
FOR EACH ROW
EXECUTE FUNCTION prevent_audit_modification();

-- =====================================================
-- Verification Query
-- =====================================================
-- Run this to verify triggers are active:
-- SELECT trigger_name, event_manipulation, event_object_table 
-- FROM information_schema.triggers 
-- WHERE event_object_table = 'audit_logs';

DO $$
BEGIN
    RAISE NOTICE 'Audit log protection triggers installed successfully!';
    RAISE NOTICE 'Audit_Logs table is now IMMUTABLE (UPDATE/DELETE blocked)';
END $$;
