-- ============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================================
-- This script creates all RLS policies for the 7 THREAD database tables
-- Run this in Supabase SQL Editor and click RUN
-- All policies ensure users can only access their own data

-- ============================================================================
-- TABLE 1: users
-- ============================================================================
-- Users table is special: ID column is the user's UUID from auth.uid()
-- Only 1 policy needed for SELECT, UPDATE, DELETE

CREATE POLICY "auth_users_see_own_row"
ON public.users
FOR SELECT
USING (auth.uid() = id);

CREATE POLICY "auth_users_update_own_row"
ON public.users
FOR UPDATE
USING (auth.uid() = id)
WITH CHECK (auth.uid() = id);

CREATE POLICY "auth_users_delete_own_row"
ON public.users
FOR DELETE
USING (auth.uid() = id);

-- ============================================================================
-- TABLE 2: journal_entries
-- ============================================================================
-- Users can only read their own entries

CREATE POLICY "journal_entries_users_can_read_own_data"
ON public.journal_entries
FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "journal_entries_users_can_create_own_data"
ON public.journal_entries
FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "journal_entries_users_can_update_own_data"
ON public.journal_entries
FOR UPDATE
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "journal_entries_users_can_delete_own_data"
ON public.journal_entries
FOR DELETE
USING (auth.uid() = user_id);

-- ============================================================================
-- TABLE 3: incidents
-- ============================================================================
-- Users can only read/write their own incidents

CREATE POLICY "incidents_users_can_read_own_data"
ON public.incidents
FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "incidents_users_can_create_own_data"
ON public.incidents
FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "incidents_users_can_update_own_data"
ON public.incidents
FOR UPDATE
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "incidents_users_can_delete_own_data"
ON public.incidents
FOR DELETE
USING (auth.uid() = user_id);

-- ============================================================================
-- TABLE 4: incident_links
-- ============================================================================
-- Users can only link incidents they own

CREATE POLICY "incident_links_users_can_read_own_data"
ON public.incident_links
FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "incident_links_users_can_create_own_data"
ON public.incident_links
FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "incident_links_users_can_update_own_data"
ON public.incident_links
FOR UPDATE
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "incident_links_users_can_delete_own_data"
ON public.incident_links
FOR DELETE
USING (auth.uid() = user_id);

-- ============================================================================
-- TABLE 5: threads
-- ============================================================================
-- Users can only read/write their own threads

CREATE POLICY "threads_users_can_read_own_data"
ON public.threads
FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "threads_users_can_create_own_data"
ON public.threads
FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "threads_users_can_update_own_data"
ON public.threads
FOR UPDATE
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "threads_users_can_delete_own_data"
ON public.threads
FOR DELETE
USING (auth.uid() = user_id);

-- ============================================================================
-- TABLE 6: user_corrections
-- ============================================================================
-- Users can only read/write their own corrections

CREATE POLICY "user_corrections_users_can_read_own_data"
ON public.user_corrections
FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "user_corrections_users_can_create_own_data"
ON public.user_corrections
FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "user_corrections_users_can_update_own_data"
ON public.user_corrections
FOR UPDATE
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "user_corrections_users_can_delete_own_data"
ON public.user_corrections
FOR DELETE
USING (auth.uid() = user_id);

-- ============================================================================
-- TABLE 7: audit_log
-- ============================================================================
-- Users can only read/write their own audit log entries

CREATE POLICY "audit_log_users_can_read_own_data"
ON public.audit_log
FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "audit_log_users_can_create_own_data"
ON public.audit_log
FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "audit_log_users_can_update_own_data"
ON public.audit_log
FOR UPDATE
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "audit_log_users_can_delete_own_data"
ON public.audit_log
FOR DELETE
USING (auth.uid() = user_id);

-- ============================================================================
-- VERIFICATION
-- ============================================================================
-- After running this script, verify policies were created:
--
-- 1. Go to Supabase Dashboard > Table Editor
-- 2. Click each table
-- 3. Click the "RLS" tab (top right)
-- 4. You should see ~4 policies per table
--
-- Expected total: 3 policies for users + 4×6 policies for other tables = 27 policies
--
-- If you see all policies listed with green checkmarks, RLS setup is complete! ✅
-- ============================================================================
