# Deploy Database Schema to Supabase

## Status
- ✅ All 265 tests passing locally
- ✅ API layer complete with graceful degradation
- ✅ Database schema ready (database-schema.sql)
- ⏳ **NEXT: Deploy schema to your Supabase project**

## Your Supabase Project
- **Project ID**: zwuqdfjbzztquwyzlivy
- **URL**: https://zwuqdfjbzztquwyzlivy.supabase.co
- **Access**: Go to https://app.supabase.com and select your project

## Step 1: Deploy Database Schema (5 minutes)

### 1.1 Copy the SQL
Open the file at the root of the repository:
```
database-schema.sql
```

**Copy the entire contents** (all ~150 lines of SQL).

### 1.2 Go to Supabase SQL Editor
1. Open https://app.supabase.com
2. Select your project `zwuqdfjbzztquwyzlivy`
3. Click **SQL Editor** (left sidebar)
4. Click **+ New Query**

### 1.3 Paste and Run
1. Paste the entire database-schema.sql content into the SQL editor
2. Click the **RUN** button (bottom right)
3. Wait for confirmation "Query executed successfully"

### 1.4 Verify Tables Created
1. Click **Table Editor** (left sidebar)
2. You should see **7 tables**:
   - ✓ users
   - ✓ journal_entries
   - ✓ incidents
   - ✓ incident_links
   - ✓ threads
   - ✓ user_corrections
   - ✓ audit_log

If all 7 tables appear, **schema deployment is complete!** ✅

## Step 2: Enable Row Level Security (RLS) - 10 minutes

**IMPORTANT**: RLS must be enabled for security. Without it, any authenticated user can read/write ANY user's data.

### 2.1 Enable RLS on each table

For each of the 7 tables, follow these steps:

1. Click **Table Editor** (left sidebar)
2. Select the table (start with `users`)
3. Click the **RLS** tab (top right of table view)
4. Click **Enable RLS**
5. Confirm "RLS enabled" (button changes to orange/green)

**Repeat for all 7 tables:**
- users
- journal_entries
- incidents
- incident_links
- threads
- user_corrections
- audit_log

### 2.2 Add Policies for `users` table (most restrictive)

After enabling RLS on `users`:

1. Click **New Policy**
2. Select **For all**
3. Policy name: `auth_users_see_own_row`
4. Under **Using**, paste:
```sql
auth.uid() = id
```
5. Click **Review** then **Save**

**Repeat for other policies** (see detailed policy guide below)

### 2.3 Add Policies for other 6 tables

For `journal_entries`, `incidents`, `incident_links`, `threads`, `user_corrections`, `audit_log`:

Create 3 policies per table:

**Policy 1: SELECT (Read own data)**
- Policy name: `users_can_read_own_data`
- For: SELECT
- Using:
```sql
auth.uid() = user_id
```

**Policy 2: INSERT (Create own data)**
- Policy name: `users_can_create_own_data`
- For: INSERT
- With check:
```sql
auth.uid() = user_id
```

**Policy 3: UPDATE (Modify own data)**
- Policy name: `users_can_update_own_data`
- For: UPDATE
- Using:
```sql
auth.uid() = user_id
```
- With check:
```sql
auth.uid() = user_id
```

**Policy 4: DELETE (Delete own data)**
- Policy name: `users_can_delete_own_data`
- For: DELETE
- Using:
```sql
auth.uid() = user_id
```

## Step 3: Test Connection (5 minutes)

### 3.1 Start the dev server
```bash
npm run dev
```

### 3.2 Check browser console
1. Open http://localhost:5173
2. Press **F12** (Developer Tools)
3. Go to **Console** tab
4. You should see NO errors about Supabase

### 3.3 Verify API connectivity
In browser console, type:
```javascript
await import('./src/lib/supabase').then(m => m.isSupabaseConfigured())
```

Expected output: `true`

## Troubleshooting

### "Duplicate key value violates unique constraint"
- Schema already deployed to this project
- Safe to ignore, tables already exist

### "Permission denied" errors
- RLS policies not set up
- Go back to Step 2 and enable all policies

### "VITE_SUPABASE_* not found"
- .env.local file is missing
- Recreate it with your credentials:
```env
VITE_SUPABASE_URL=https://zwuqdfjbzztquwyzlivy.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

## What's Next?

After schema + RLS are deployed:

1. **Phase 6.2: Authentication** (2 hours)
   - Build LoginForm.tsx and SignupForm.tsx
   - Implement useAuth() hook
   - Add AuthGuard component
   - Write 8 auth tests

2. **Phase 6.3: Write Operations** (2.5 hours)
   - Connect API layer to App.tsx
   - Implement optimistic updates
   - Add loading states and error UI
   - Write 15 integration tests

3. **Later: Read Operations, Encryption, E2E Testing**

## Status Checklist

After completing this deployment:

- [ ] database-schema.sql deployed (7 tables created)
- [ ] RLS enabled on all 7 tables
- [ ] RLS policies added to all tables
- [ ] Browser console shows no Supabase errors
- [ ] `isSupabaseConfigured()` returns `true`
- [ ] All 265 tests still passing
- [ ] Ready for Phase 6.2 (Authentication)

## Questions?

The API layer handles all Supabase interaction. If anything fails:
- Check [src/lib/api/](./src/lib/api/) for the actual function being called
- Check [src/lib/supabase.ts](./src/lib/supabase.ts) for configuration
- Check browser console (F12) for Supabase auth errors
- Check Supabase dashboard > Logs for database errors

---

**You are here:** Phase 6.1 → 6.2 → 6.3 → 6.4+

After this deployment, all backend infrastructure is ready. Frontend just needs auth layer and write operations wired up.
