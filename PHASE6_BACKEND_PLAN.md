# Phase 6: Backend & Supabase Integration Plan

## Objective
Add secure, persistent backend storage for journal entries, incidents, threads, and user corrections using Supabase (PostgreSQL + PostgREST + Auth).

## Architecture Overview

```
React Frontend (Vite)
    ↓
Supabase Client SDK
    ↓
Supabase API Layer
    ├── Authentication (JWT)
    ├── PostgreSQL Database
    ├── Row-Level Security (RLS)
    └── Real-time Subscriptions
```

## Phase 6 Breakdown (8-10 hours total)

### Phase 6.1: Supabase Setup & Schema (2 hours)
**Goal:** Create Supabase project and design database schema

**Tasks:**
1. Create Supabase project and configure authentication
2. Design and create database schema:
   - `users` table (profile data, encryption keys)
   - `journal_entries` table (user's journal entries)
   - `incidents` table (structured incident records)
   - `incident_links` table (relationships between incidents)
   - `threads` table (confirmed candidate threads)
   - `user_corrections` table (feedback on safety detection)
   - `audit_log` table (tracking changes)
3. Set up Row-Level Security (RLS) policies
4. Configure environment variables

**Success Criteria:**
- Supabase project active with database configured
- Schema created with proper relationships
- RLS policies enable users to only see/modify their own data
- .env configured with Supabase keys

**Tests:** None yet (backend setup)

---

### Phase 6.2: Supabase Client Integration (2 hours)
**Goal:** Add Supabase client to React app and create auth flow

**Tasks:**
1. Install `@supabase/supabase-js` and `@supabase/auth-helpers-react`
2. Create `src/lib/supabase.ts` - Supabase client initialization
3. Create `src/hooks/useAuth.ts` - Auth state management
4. Add authentication UI components:
   - Login form (email/password)
   - Sign-up form with password confirmation
   - Logout button
   - User profile dropdown
5. Add auth redirect logic to App.tsx
6. Create auth guard wrapper

**Success Criteria:**
- Supabase client properly configured
- Users can sign up, log in, log out
- Auth state persists across page reloads
- Protected routes require authentication

**Tests:** 8 tests
- Login/signup form submission
- Token persistence
- Auth state updates
- Logout functionality

---

### Phase 6.3: Data Sync - Write Operations (2.5 hours)
**Goal:** Add database write operations for entries, incidents, threads

**Tasks:**
1. Create `src/lib/api/entries.ts` - Journal entry CRUD
   - `createEntry(text, tags, relationshipTag)` → returns id
   - `updateEntry(id, updates)` → returns updated entry
   - `deleteEntry(id)` → confirms deletion
   - `getEntries(userId)` → fetches all user entries

2. Create `src/lib/api/incidents.ts` - Incident CRUD
   - `createIncident(entryId, observation, interpretation, impact, evidenceNotes)`
   - `updateIncident(id, updates)`
   - `deleteIncident(id)`
   - `getIncidents(userId)`
   - `linkIncidents(id1, id2)`
   - `unlinkIncidents(id1, id2)`

3. Create `src/lib/api/threads.ts` - Thread confirmation
   - `confirmThread(candidateId, conceptId)` → creates thread record
   - `dismissThread(candidateId)` → marks as dismissed
   - `getThreads(userId)` → fetches confirmed threads

4. Create `src/lib/api/corrections.ts` - User feedback
   - `recordCorrection(incidentId, correctionType, notes)`
   - `getCorrections(incidentId)`

5. Update App.tsx to call appropriate API functions
6. Add error handling and retry logic

**Success Criteria:**
- All CRUD operations working
- Data properly stored in Supabase
- Timestamps auto-managed (created_at, updated_at)
- Foreign key relationships maintained
- Soft deletes where appropriate

**Tests:** 15 tests
- Entry creation/update/delete
- Incident creation/update/delete
- Incident linking/unlinking
- Thread confirmation/dismissal
- Correction recording
- Error handling (duplicate keys, permissions, network)

---

### Phase 6.4: Data Sync - Read Operations & Caching (1.5 hours)
**Goal:** Fetch data from Supabase and implement efficient caching

**Tasks:**
1. Create `src/hooks/useEntries.ts` - Custom hook for entries
   - Fetch on mount
   - Real-time subscription updates
   - Local cache with sync state
   - Refetch capability

2. Create `src/hooks/useIncidents.ts` - Custom hook for incidents
   - Fetch on mount
   - Real-time updates
   - Lazy load linked incidents

3. Create `src/hooks/useThreads.ts` - Custom hook for threads
   - Fetch confirmed threads only
   - Cache invalidation on confirmation/dismissal

4. Update App.tsx to use new hooks
5. Add loading states and error boundaries
6. Implement optimistic updates

**Success Criteria:**
- Data loads from Supabase on app start
- Real-time updates when changes occur
- Smooth loading states (skeleton screens)
- Errors gracefully handled
- Offline mode gracefully degrades

**Tests:** 12 tests
- Data fetching
- Real-time subscription updates
- Optimistic updates
- Error states
- Loading states
- Offline fallback

---

### Phase 6.5: Encryption & Data Protection (1.5 hours)
**Goal:** Implement client-side encryption for sensitive data

**Tasks:**
1. Install `libsodium.js` or use `crypto-js`
2. Create `src/lib/encryption.ts` - Encryption utilities
   - `deriveKey(password)` → encryption key
   - `encrypt(plaintext, key)` → ciphertext
   - `decrypt(ciphertext, key)` → plaintext
   - Use AES-256-GCM for authenticated encryption

3. Create `src/hooks/useEncryption.ts` - Encryption state
   - Manage master password
   - Encrypt/decrypt on write/read
   - Cache decrypted key (not plaintext)

4. Add password change functionality
5. Add data export/import with encryption

**Success Criteria:**
- Sensitive data encrypted before sending to database
- Encryption key never sent to server
- Master password protected (salt + iterations)
- Decryption transparent to components
- Password change re-encrypts all data

**Tests:** 10 tests
- Key derivation
- Encryption/decryption round-trip
- Password validation
- Password change
- Data export (encrypted backup)
- Data import (restore from backup)

---

### Phase 6.6: Testing & Validation (1 hour)
**Goal:** Test full backend integration end-to-end

**Tasks:**
1. Create end-to-end test scenario:
   - User signs up
   - Creates entry
   - Records incident
   - Confirms thread
   - Records correction
   - Logs out and back in
   - Verifies data persisted
2. Test offline scenarios
3. Test permission/RLS enforcement
4. Load test with 100+ entries/incidents

**Success Criteria:**
- Full workflow succeeds
- Data persists across sessions
- Permissions enforced at database level
- Performance acceptable (< 2s load time)
- No sensitive data logged

**Tests:** 8 tests
- End-to-end workflow
- Offline sync
- Permission enforcement
- Performance benchmarks
- Data integrity

---

## Database Schema

### users
```sql
CREATE TABLE users (
  id UUID PRIMARY KEY (auth.uid()),
  email TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT now(),
  updated_at TIMESTAMP DEFAULT now(),
  encrypted_key_salt TEXT,
  encrypted_key_hash TEXT,
  CONSTRAINT users_email_key UNIQUE(email)
);
```

### journal_entries
```sql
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
```

### incidents
```sql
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
```

### incident_links
```sql
CREATE TABLE incident_links (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  incident_id UUID NOT NULL REFERENCES incidents(id) ON DELETE CASCADE,
  related_incident_id UUID NOT NULL REFERENCES incidents(id) ON DELETE CASCADE,
  created_at TIMESTAMP DEFAULT now(),
  CONSTRAINT incident_links_no_self_link CHECK (incident_id != related_incident_id),
  UNIQUE(incident_id, related_incident_id)
);
```

### threads
```sql
CREATE TABLE threads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  entry_id UUID NOT NULL REFERENCES journal_entries(id) ON DELETE CASCADE,
  concept_id INTEGER NOT NULL,
  status TEXT DEFAULT 'confirmed', -- confirmed, dismissed
  created_at TIMESTAMP DEFAULT now(),
  UNIQUE(entry_id, concept_id)
);
```

### user_corrections
```sql
CREATE TABLE user_corrections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  incident_id UUID NOT NULL REFERENCES incidents(id) ON DELETE CASCADE,
  correction_type TEXT NOT NULL, -- accept, dismiss, edit
  notes TEXT,
  created_at TIMESTAMP DEFAULT now()
);
```

### audit_log
```sql
CREATE TABLE audit_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  action TEXT NOT NULL,
  table_name TEXT NOT NULL,
  record_id UUID NOT NULL,
  changes JSONB,
  created_at TIMESTAMP DEFAULT now()
);
```

## Implementation Strategy

### Step-by-step approach:
1. **Day 1:** Set up Supabase, create schema, implement basic auth
2. **Day 2:** Implement data sync (read/write), add caching
3. **Day 3:** Add encryption, testing, documentation

### Risk Mitigation:
- Start with read-only test data to verify schema
- Use Supabase local development for testing
- Implement data validation on client and server
- Add comprehensive error handling
- Document all API contracts

### Breaking Changes:
- All data stored remotely (users won't see existing demo data)
- Requires authentication (adds login step)
- Some features require internet connection

### Rollback Plan:
- Keep local storage as fallback
- Export data before migration
- Maintain version compatibility

## Success Criteria

- [x] Supabase project created and configured
- [ ] Database schema designed and tested
- [ ] Authentication flow working (signup/login/logout)
- [ ] CRUD operations implemented for all models
- [ ] Real-time data sync working
- [ ] Encryption implemented and tested
- [ ] All 51 new tests passing
- [ ] Zero lint warnings
- [ ] TypeScript strict mode OK
- [ ] Performance: <2s page load time
- [ ] Data persists across sessions
- [ ] Permissions enforced by RLS

## Testing Strategy

**Total New Tests:** 51
- Phase 6.1: 0 tests (setup)
- Phase 6.2: 8 tests (auth)
- Phase 6.3: 15 tests (write ops)
- Phase 6.4: 12 tests (read ops)
- Phase 6.5: 10 tests (encryption)
- Phase 6.6: 6 tests (e2e)

**Coverage:**
- All API functions
- Error scenarios
- Permission enforcement
- Data integrity
- Encryption/decryption
- Real-time sync
- Offline behavior

## Next Steps

1. Create Supabase project (requires free account)
2. Set up PostgreSQL schema
3. Configure authentication
4. Implement client SDK
5. Add API layer
6. Implement encryption
7. Write and run tests
8. Deploy to production

---

**Estimated Timeline:** 2-3 weeks with testing
**Team Size:** 1-2 developers
**Risk Level:** Medium (requires external service, encryption)
**Value:** High (enables production deployment)
