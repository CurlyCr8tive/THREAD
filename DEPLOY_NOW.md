# 🚀 Quick Deploy Reference

## Status Summary
- **Tests**: 265 / 265 ✅ passing
- **Build**: ✅ 357.82 KB gzipped
- **API Layer**: ✅ 23 functions ready
- **Database Schema**: ✅ 7 tables, ready to deploy
- **Your Project**: zwuqdfjbzztquwyzlivy

---

## 📋 Deployment Checklist (20 minutes)

### ✅ STEP 1: Deploy Schema (5 min)
```
1. Open: https://app.supabase.com
2. Select project: zwuqdfjbzztquwyzlivy
3. Click: SQL Editor > + New Query
4. Copy from: database-schema.sql (entire file)
5. Paste into editor
6. Click: RUN
7. Verify: 7 tables in Table Editor
   - users ✓
   - journal_entries ✓
   - incidents ✓
   - incident_links ✓
   - threads ✓
   - user_corrections ✓
   - audit_log ✓
```

### ✅ STEP 2: Enable RLS (10 min)
```
For each of 7 tables:
  1. Go to Table Editor > Select table
  2. Click RLS tab
  3. Click "Enable RLS"
  4. Wait for orange toggle
  
Then add policies (see policy templates below)
```

### ✅ STEP 3: Test Connection (5 min)
```bash
npm run dev
# Open: http://localhost:5173
# Press: F12 (Dev Tools)
# Check: Console - should see NO Supabase errors
# If errors: Check RLS policies
```

---

## 🔐 RLS Policy Quick Template

### For `users` table (1 policy):
```
Name: auth_users_see_own_row
For: SELECT, UPDATE, DELETE
Using: auth.uid() = id
```

### For all other 6 tables (4 policies each):
```
✓ SELECT
  Using: auth.uid() = user_id

✓ INSERT
  With check: auth.uid() = user_id

✓ UPDATE
  Using: auth.uid() = user_id
  With check: auth.uid() = user_id

✓ DELETE
  Using: auth.uid() = user_id
```

Apply to:
- journal_entries
- incidents
- incident_links
- threads
- user_corrections
- audit_log

---

## 🆘 Troubleshooting

| Problem | Solution |
|---------|----------|
| "Duplicate key" error | Tables already exist - safe to ignore |
| "Permission denied" errors | Enable RLS on table first (orange toggle) |
| Browser console: Supabase errors | Check RLS policies are correct |
| API returns UNCONFIGURED | .env.local missing or invalid |
| Tests failing after deploy | Expected if .env.local now has credentials |

---

## ✨ What's Deployed

✅ **Database (PostgreSQL)**
- 7 tables with relationships
- 11 indexes for performance
- Audit trail for compliance
- Ready for RLS policies

✅ **Frontend** (No changes needed)
- All 265 tests passing
- API layer handles Supabase calls
- Graceful degradation built-in
- Ready for authentication

✅ **Configuration**
- .env.local with credentials
- Not committed to git (safe)
- Same file works for Vercel deployment

---

## 🎯 After Deployment

Once schema + RLS are deployed:

```bash
# Verify everything still works
npm test                # 265 tests ✅
npm run build          # Build succeeds ✅
npm run dev            # No console errors ✅
```

**Next Phase**: Authentication (Phase 6.2)
- 2 hours to build LoginForm, SignupForm, useAuth hook
- 8 auth tests
- Then wire up write operations (Phase 6.3)

---

## 📞 Still Need Help?

Detailed guides in repo:
- **[DEPLOY_TO_SUPABASE.md](./DEPLOY_TO_SUPABASE.md)** - Full deployment guide
- **[PHASE6_STATUS.md](./PHASE6_STATUS.md)** - Architecture + all details
- **[database-schema.sql](./database-schema.sql)** - The exact SQL to run

---

**Everything is ready. Deploy now! 🚀**
