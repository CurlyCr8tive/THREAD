# THREAD Supabase Infrastructure - Setup Checklist

**Project ID:** zwuqdfjbzztquwyzlivy  
**Status:** Ready for Manual Setup  
**Estimated Time:** 15-20 minutes

---

## Pre-Setup Requirements

Before starting, you need:
- [ ] Access to https://app.supabase.com
- [ ] THREAD project created and accessible
- [ ] Project ID: `zwuqdfjbzztquwyzlivy`
- [ ] Admin access to the Supabase project

---

## Setup Checklist

### Phase 1: Deploy Database Schema ⏳

**Files:**
- `database-schema.sql` - Contains all 7 table definitions + 11 indexes

**Steps:**
- [ ] 1.1 Open Supabase Dashboard → SQL Editor
- [ ] 1.2 Click "+ New Query"
- [ ] 1.3 Copy entire contents of `database-schema.sql`
- [ ] 1.4 Paste into SQL Editor
- [ ] 1.5 Click "Run" button
- [ ] 1.6 Verify success message appears
- [ ] 1.7 Check Table Editor - should show 7 tables:
  - [ ] users
  - [ ] journal_entries
  - [ ] incidents
  - [ ] incident_links
  - [ ] threads
  - [ ] user_corrections
  - [ ] audit_log

**Verification:** All 7 tables visible in Table Editor ✅

---

### Phase 2: Enable Row Level Security (RLS) ⏳

**Overview:** Activate RLS on all 7 tables

**Steps per table (repeat for each table):**
1. Click table name in Table Editor
2. Click RLS icon (lock) in top right
3. Click "Enable RLS"
4. Confirm popup

**Checklist:**
- [ ] 2.1 Enable RLS on `users`
- [ ] 2.2 Enable RLS on `journal_entries`
- [ ] 2.3 Enable RLS on `incidents`
- [ ] 2.4 Enable RLS on `incident_links`
- [ ] 2.5 Enable RLS on `threads`
- [ ] 2.6 Enable RLS on `user_corrections`
- [ ] 2.7 Enable RLS on `audit_log`

**Verification:** All tables show lock icon in Table Editor ✅

---

### Phase 3: Create RLS Policies ⏳

**Files:**
- `rls-policies-complete.sql` - Ready-to-deploy policies (22 total)

**Method 1: Manual UI (GUI)**
See `SUPABASE_SETUP_STEP_BY_STEP.md` for detailed per-table instructions

**Method 2: Automated via SQL**
1. Open SQL Editor → "+ New Query"
2. Copy entire contents of `rls-policies-complete.sql`
3. Click "Run"
4. Verify: "Executed successfully"

**Expected Results (Method 2):**
- 22 policies created (shows in output)
- Verification query shows all 22 policies

**Checklist:**
- [ ] 3.1 Choose Method 1 (GUI) or Method 2 (SQL)
- [ ] 3.2 For Method 1: Create 22 policies per guide
  - [ ] 2 policies for `users`
  - [ ] 4 policies for `journal_entries`
  - [ ] 4 policies for `incidents`
  - [ ] 3 policies for `incident_links`
  - [ ] 3 policies for `threads`
  - [ ] 2 policies for `user_corrections`
  - [ ] 2 policies for `audit_log`
- [ ] 3.3 For Method 2: Run SQL file, verify 22 policies

**Verification:** Each table shows RLS policies in UI ✅

---

### Phase 4: Get Credentials ⏳

**Where to find them:**
- Supabase Dashboard → Settings (gear) → API tab

**Steps:**
- [ ] 4.1 Find "Project URL" - looks like `https://zwuqdfjbzztquwyzlivy.supabase.co`
- [ ] 4.2 Find "Project API Keys" section
- [ ] 4.3 Copy "Anon public" key - starts with `eyJ...`
- [ ] 4.4 Write down both values (keep secure!)

**Example:**
```
VITE_SUPABASE_URL=https://zwuqdfjbzztquwyzlivy.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

---

### Phase 5: Configure Environment Variables ⏳

**Files to Update:**
- `.env.local` - Your local development config (don't commit!)

**Steps:**
- [ ] 5.1 Open `.env.local` in VS Code
- [ ] 5.2 Update `VITE_SUPABASE_URL` with your project URL
- [ ] 5.3 Update `VITE_SUPABASE_ANON_KEY` with your anon key
- [ ] 5.4 Verify `.env.local` is in `.gitignore` (never commit secrets!)
- [ ] 5.5 Save file

**Result:**
```bash
VITE_SUPABASE_URL=https://zwuqdfjbzztquwyzlivy.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
VITE_APP_NAME=THREAD
VITE_APP_ENV=development
```

---

### Phase 6: Test Local Connection ⏳

**Terminal Commands:**
```bash
# Kill any existing dev server
# Then start fresh:
npm run dev
```

**Testing:**
- [ ] 6.1 Open browser → http://localhost:5173
- [ ] 6.2 Click "Get Started"
- [ ] 6.3 Click "Sign Up"
- [ ] 6.4 Use test email: `test-user-1@example.com`
- [ ] 6.5 Use password: `TestPassword123!`
- [ ] 6.6 Click "Sign Up"
- [ ] 6.7 After signup, app loads (see "Today" page)
- [ ] 6.8 Check browser console (F12) - no red errors

**Verification:** Signup works, app loads ✅

---

### Phase 7: Test Data Persistence ⏳

**Terminal Commands:**
```bash
# App should still be running
# Just use the browser
```

**Testing:**
- [ ] 7.1 You're logged in after signup
- [ ] 7.2 Navigate to "New Entry"
- [ ] 7.3 Type some text: "Test entry from THREAD setup"
- [ ] 7.4 Click "Save Entry"
- [ ] 7.5 Navigate to "Today"
- [ ] 7.6 Your entry appears in Today
- [ ] 7.7 Click entry to view/edit
- [ ] 7.8 Verify content saved correctly

**Verification:** Data persists ✅

---

### Phase 8: Test Multi-Tab Real-Time Sync ⏳

**Browser Steps:**
- [ ] 8.1 Right-click tab → "Duplicate Tab"
- [ ] 8.2 You have 2 tabs now, both logged in
- [ ] 8.3 In Tab A: Click "New Entry"
- [ ] 8.4 In Tab A: Type "Multi-tab test"
- [ ] 8.5 In Tab A: Click "Save Entry"
- [ ] 8.6 Switch to Tab B
- [ ] 8.7 Check Tab B - new entry appears instantly!
- [ ] 8.8 If instant: Real-time sync working ✅

**Verification:** Real-time sync works ✅

---

## Verification Queries (Optional)

Run these in Supabase SQL Editor to verify setup:

**Query 1: Check tables exist**
```sql
SELECT table_name FROM information_schema.tables 
WHERE table_schema = 'public' 
ORDER BY table_name;
```
Expected: 7 tables

**Query 2: Check RLS enabled**
```sql
SELECT schemaname, tablename, rowsecurity 
FROM pg_tables 
WHERE schemaname = 'public' 
ORDER BY tablename;
```
Expected: All tables have `rowsecurity = true`

**Query 3: Check policies created**
```sql
SELECT tablename, policyname, cmd 
FROM pg_policies 
WHERE schemaname = 'public' 
ORDER BY tablename, policyname;
```
Expected: 22 policies total

**Query 4: Check indexes created**
```sql
SELECT indexname FROM pg_indexes 
WHERE schemaname = 'public' 
ORDER BY indexname;
```
Expected: 11 indexes for performance

---

## Troubleshooting

| Issue | Solution |
|-------|----------|
| "Policy not found" error | Make sure RLS is enabled before creating policies |
| "Failed to insert" | Check `.env.local` has correct credentials |
| Connection refused | Restart dev server after updating `.env.local` |
| Signup fails | Check Supabase auth is enabled in project settings |
| Real-time sync slow | Check RLS policies are correct (should still be instant) |
| App shows blank page | Check F12 console for errors, verify VITE variables |

---

## Security Checklist

- ✅ Database schema deployed
- ✅ RLS enabled on all tables
- ✅ 22 policies configured
- ✅ Users isolated (can only see own data)
- ✅ Credentials in `.env.local` (not committed)
- ✅ No service role key in client
- ✅ No secrets in git history

---

## Next Steps (After Completion)

1. **Local Testing** ✅
   - Test signup flow
   - Create entries
   - Verify real-time sync
   - Test on mobile

2. **Cloud Deployment** (see DEPLOYMENT_READY.md)
   - Deploy to Vercel or Netlify
   - Configure environment variables
   - Test in production

3. **Monitoring**
   - Check Supabase logs
   - Monitor database performance
   - Track user activity

---

## Important Files Reference

| File | Purpose |
|------|---------|
| `database-schema.sql` | Create 7 tables + 11 indexes |
| `rls-policies-complete.sql` | Create 22 security policies |
| `SUPABASE_SETUP_STEP_BY_STEP.md` | Detailed GUI instructions |
| `.env.local` | Your local credentials |
| `.env.local.example` | Example config (commit this) |

---

## Support & Resources

- **Supabase Docs:** https://supabase.com/docs
- **This Repository:** https://github.com/CurlyCr8tive/THREAD
- **Supabase Project:** https://app.supabase.com/project/zwuqdfjbzztquwyzlivy
- **Issue Tracker:** GitHub Issues

---

## Completion Summary

After checking all boxes above:

✅ Database fully deployed  
✅ Row Level Security configured  
✅ Local testing complete  
✅ Real-time sync verified  
✅ Ready for cloud deployment  

**Next:** Follow `DEPLOYMENT_READY.md` to deploy to Vercel or Netlify

---

**Last Updated:** December 2, 2026  
**Setup Time:** ~20 minutes  
**Difficulty:** Easy (mostly copy-paste)  
**Status:** Ready to begin! 🚀
