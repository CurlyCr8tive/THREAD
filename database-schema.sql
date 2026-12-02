-- THREAD Database Schema Deployment
-- This script creates all 7 tables needed for the backend
-- Run each query separately in Supabase SQL Editor and click "Run"

-- ============================================================================
-- TABLE 1: users
-- ============================================================================
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT auth.uid(),
  email TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT now(),
  updated_at TIMESTAMP DEFAULT now(),
  encrypted_key_salt TEXT,
  encrypted_key_hash TEXT,
  CONSTRAINT users_email_key UNIQUE(email)
);

-- ============================================================================
-- TABLE 2: journal_entries
-- ============================================================================
CREATE TABLE journal_entries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  text TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT now(),
  updated_at TIMESTAMP DEFAULT now(),
  relationship_tag TEXT,
  manual_tags INTEGER[],
  encrypted BOOLEAN DEFAULT false
);

-- ============================================================================
-- TABLE 3: incidents
-- ============================================================================
CREATE TABLE incidents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  entry_id UUID REFERENCES journal_entries(id) ON DELETE SET NULL,
  event_date DATE NOT NULL,
  recorded_at TIMESTAMP DEFAULT now(),
  observation TEXT NOT NULL,
  interpretation TEXT,
  impact TEXT,
  evidence_notes TEXT,
  created_at TIMESTAMP DEFAULT now(),
  updated_at TIMESTAMP DEFAULT now(),
  encrypted BOOLEAN DEFAULT false
);

-- ============================================================================
-- TABLE 4: incident_links
-- ============================================================================
CREATE TABLE incident_links (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  incident_id UUID NOT NULL REFERENCES incidents(id) ON DELETE CASCADE,
  related_incident_id UUID NOT NULL REFERENCES incidents(id) ON DELETE CASCADE,
  created_at TIMESTAMP DEFAULT now(),
  CONSTRAINT incident_links_no_self_link CHECK (incident_id != related_incident_id),
  UNIQUE(incident_id, related_incident_id)
);

-- ============================================================================
-- TABLE 5: threads
-- ============================================================================
CREATE TABLE threads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  entry_id UUID NOT NULL REFERENCES journal_entries(id) ON DELETE CASCADE,
  concept_id INTEGER NOT NULL,
  status TEXT DEFAULT 'confirmed',
  created_at TIMESTAMP DEFAULT now(),
  UNIQUE(entry_id, concept_id)
);

-- ============================================================================
-- TABLE 6: user_corrections
-- ============================================================================
CREATE TABLE user_corrections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  incident_id UUID NOT NULL REFERENCES incidents(id) ON DELETE CASCADE,
  correction_type TEXT NOT NULL,
  notes TEXT,
  created_at TIMESTAMP DEFAULT now()
);

-- ============================================================================
-- TABLE 7: audit_log
-- ============================================================================
CREATE TABLE audit_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  action TEXT NOT NULL,
  table_name TEXT NOT NULL,
  record_id UUID NOT NULL,
  changes JSONB,
  created_at TIMESTAMP DEFAULT now()
);

-- ============================================================================
-- INDEXES (for performance)
-- ============================================================================
CREATE INDEX idx_journal_entries_user_id ON journal_entries(user_id);
CREATE INDEX idx_journal_entries_created_at ON journal_entries(created_at DESC);
CREATE INDEX idx_incidents_user_id ON incidents(user_id);
CREATE INDEX idx_incidents_entry_id ON incidents(entry_id);
CREATE INDEX idx_incidents_event_date ON incidents(event_date);
CREATE INDEX idx_threads_user_id ON threads(user_id);
CREATE INDEX idx_threads_entry_id ON threads(entry_id);
CREATE INDEX idx_user_corrections_user_id ON user_corrections(user_id);
CREATE INDEX idx_user_corrections_incident_id ON user_corrections(incident_id);
CREATE INDEX idx_audit_log_user_id ON audit_log(user_id);
CREATE INDEX idx_audit_log_created_at ON audit_log(created_at DESC);
