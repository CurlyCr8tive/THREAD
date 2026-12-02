-- THREAD RLS (Row Level Security) Policies
-- Deploy these after creating tables in Supabase SQL Editor
-- This secures all data so users can only access their own records

-- ============================================================================
-- Enable RLS on all tables
-- ============================================================================
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE journal_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE incidents ENABLE ROW LEVEL SECURITY;
ALTER TABLE incident_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE threads ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_corrections ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_log ENABLE ROW LEVEL SECURITY;

-- ============================================================================
-- Users Table Policies (2 policies)
-- ============================================================================
-- Users can only read their own row
CREATE POLICY users_select_own ON users
  FOR SELECT
  USING (auth.uid() = id);

-- Users can only update their own row
CREATE POLICY users_update_own ON users
  FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- ============================================================================
-- Journal Entries Table Policies (4 policies)
-- ============================================================================
-- Users can only read their own entries
CREATE POLICY journal_entries_select_own ON journal_entries
  FOR SELECT
  USING (auth.uid() = user_id);

-- Users can only insert entries for themselves
CREATE POLICY journal_entries_insert_own ON journal_entries
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Users can only update their own entries
CREATE POLICY journal_entries_update_own ON journal_entries
  FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Users can only delete their own entries
CREATE POLICY journal_entries_delete_own ON journal_entries
  FOR DELETE
  USING (auth.uid() = user_id);

-- ============================================================================
-- Incidents Table Policies (4 policies)
-- ============================================================================
-- Users can only read their own incidents
CREATE POLICY incidents_select_own ON incidents
  FOR SELECT
  USING (auth.uid() = user_id);

-- Users can only insert incidents for themselves
CREATE POLICY incidents_insert_own ON incidents
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Users can only update their own incidents
CREATE POLICY incidents_update_own ON incidents
  FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Users can only delete their own incidents
CREATE POLICY incidents_delete_own ON incidents
  FOR DELETE
  USING (auth.uid() = user_id);

-- ============================================================================
-- Incident Links Table Policies (3 policies)
-- ============================================================================
-- Users can only read their own incident links
CREATE POLICY incident_links_select_own ON incident_links
  FOR SELECT
  USING (auth.uid() = user_id);

-- Users can only insert links for their incidents
CREATE POLICY incident_links_insert_own ON incident_links
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Users can only delete their own incident links
CREATE POLICY incident_links_delete_own ON incident_links
  FOR DELETE
  USING (auth.uid() = user_id);

-- ============================================================================
-- Threads Table Policies (3 policies)
-- ============================================================================
-- Users can only read their own threads
CREATE POLICY threads_select_own ON threads
  FOR SELECT
  USING (auth.uid() = user_id);

-- Users can only insert threads for themselves
CREATE POLICY threads_insert_own ON threads
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Users can only delete their own threads
CREATE POLICY threads_delete_own ON threads
  FOR DELETE
  USING (auth.uid() = user_id);

-- ============================================================================
-- User Corrections Table Policies (2 policies)
-- ============================================================================
-- Users can only read their own corrections
CREATE POLICY user_corrections_select_own ON user_corrections
  FOR SELECT
  USING (auth.uid() = user_id);

-- Users can only insert corrections for themselves
CREATE POLICY user_corrections_insert_own ON user_corrections
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- ============================================================================
-- Audit Log Table Policies (2 policies)
-- ============================================================================
-- Users can only read their own audit logs
CREATE POLICY audit_log_select_own ON audit_log
  FOR SELECT
  USING (auth.uid() = user_id);

-- Users can only insert audit logs for themselves
CREATE POLICY audit_log_insert_own ON audit_log
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- ============================================================================
-- Verification Query
-- ============================================================================
-- Run this query to verify all policies are created:
-- SELECT tablename, policyname FROM pg_policies 
-- WHERE schemaname = 'public' 
-- ORDER BY tablename, policyname;
-- Expected: 22 policies total (2+4+4+3+3+2+2)
