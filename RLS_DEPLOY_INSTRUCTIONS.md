# Deploy RLS Policies - Quick Instructions

## 📋 What to Do (2 minutes)

### STEP 1: Copy the SQL

Open this file:
```
rls-policies.sql
```

**Copy the entire contents** (from the first line to the last comment)

### STEP 2: Paste into Supabase SQL Editor

1. Go to: https://app.supabase.com/project/zwuqdfjbzztquwyzlivy
2. Click: **SQL Editor** (left sidebar)
3. Click: **+ New Query**
4. **Paste** the entire SQL into the editor
5. Click the **RUN** button (bottom right, green button)

### STEP 3: Wait for Success

You should see:
```
✓ Success. No rows returned
```

### STEP 4: Verify Policies

1. Click: **Table Editor** (left sidebar)
2. Click each table and go to the **RLS** tab
3. You should see ~4 policies per table ✅

---

## 🎉 You're Done!

After policies are created:

```bash
# Verify everything still works
npm test         # Should show 265 passing ✅
npm run dev      # Should have no console errors ✅
```

**Next:** Start Phase 6.2 (Authentication) 🚀

---

## 📊 Policy Summary

| Table | Policies Created | Purpose |
|-------|-----------------|---------|
| users | 3 (SELECT, UPDATE, DELETE) | User profile isolation |
| journal_entries | 4 (CRUD) | Only access own entries |
| incidents | 4 (CRUD) | Only access own incidents |
| incident_links | 4 (CRUD) | Only link own incidents |
| threads | 4 (CRUD) | Only access own threads |
| user_corrections | 4 (CRUD) | Only access own corrections |
| audit_log | 4 (CRUD) | Only access own audit logs |

**Total: 27 policies ensuring zero data leakage** ✅

---

## ✅ You're All Set!

The SQL file has everything you need. Just copy, paste, run. That's it!
