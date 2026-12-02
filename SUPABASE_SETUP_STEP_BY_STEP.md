# Supabase Infrastructure Setup - Step by Step

**Project ID:** `zwuqdfjbzztquwyzlivy`  
**Last Updated:** December 2, 2026

---

## Overview

This guide walks you through deploying THREAD's database schema and configuring Row Level Security (RLS) in Supabase. This is required before deployment to production.

**Time Estimate:** 15-20 minutes

---

## Step 1: Access Supabase Dashboard

1. Go to https://app.supabase.com
2. Log in with your account
3. Click on the THREAD project (ID: `zwuqdfjbzztquwyzlivy`)
4. You should see the project dashboard

---

## Step 2: Deploy the Database Schema

### 2.1 Open SQL Editor
1. In the left sidebar, click **SQL Editor**
2. You should see a list of saved queries (or empty)
3. Click the **+ New Query** button in the top right

### 2.2 Paste the Schema
1. Open the file `database-schema.sql` from the THREAD repository
2. Copy the entire contents
3. Paste it into the SQL Editor query window
4. You should see approximately 70 lines of SQL

### 2.3 Execute the Schema (All At Once)
1. Click the **Run** button (or press Ctrl+Enter / Cmd+Enter)
2. Watch for success message: "Query executed successfully"
3. You should see output showing 7 tables created plus 11 indexes

### 2.4 Verify Table Creation
1. In the left sidebar, click **Table Editor**
2. You should see these 7 tables:
   - `users`
   - `journal_entries`
   - `incidents`
   - `incident_links`
   - `threads`
   - `user_corrections`
   - `audit_log`

**Success:** All tables created ✅

---

## Step 3: Enable Row Level Security (RLS)

RLS ensures users can only access their own data. We need to enable it on all tables.

### 3.1 Enable RLS on users table
1. In **Table Editor**, find and click the `users` table
2. Click on the **RLS** icon (lock icon) in the top right
3. Click **Enable RLS** if not already enabled
4. A popup appears: "Enable Row Level Security"
5. Click **Enable** to confirm

### 3.2 Enable RLS on remaining tables
Repeat step 3.1 for these tables:
- `journal_entries` ✅
- `incidents` ✅
- `incident_links` ✅
- `threads` ✅
- `user_corrections` ✅
- `audit_log` ✅

**Note:** After enabling RLS on a table, all access is blocked until policies are added. This is normal.

**Success:** RLS enabled on all 7 tables ✅

---

## Step 4: Add RLS Policies

### 4.1 Policy for `users` table

This policy allows users to read their own row only.

1. Click on the `users` table
2. Click on the **RLS** icon → **Add Policy**
3. Select **New policy** → **For full customization**
4. Configure:
   - **Policy name:** `users_select_own`
   - **Policy definition:** Click the pencil icon and enter:
     ```sql
     auth.uid() = id
     ```
   - **Target roles:** Select `authenticated`
   - **Allowed operations:** Check `SELECT`
   - Click **Review**
   - Click **Save policy**

5. Create another policy for user updates:
   - Click **Add Policy** again
   - Select **New policy**
   - **Policy name:** `users_update_own`
   - **Policy definition:**
     ```sql
     auth.uid() = id
     ```
   - **Target roles:** `authenticated`
   - **Allowed operations:** Check `UPDATE`
   - Click **Review** → **Save policy**

### 4.2 Policy for `journal_entries` table

1. Click on the `journal_entries` table
2. Click **RLS** → **Add Policy**
3. Add these policies:

**Policy 1: Select own entries**
- Name: `journal_entries_select_own`
- Definition: `auth.uid() = user_id`
- Role: `authenticated`
- Operation: `SELECT`

**Policy 2: Insert own entries**
- Name: `journal_entries_insert_own`
- Definition: `auth.uid() = user_id`
- Role: `authenticated`
- Operation: `INSERT`
- With check: `auth.uid() = user_id`

**Policy 3: Update own entries**
- Name: `journal_entries_update_own`
- Definition: `auth.uid() = user_id`
- Role: `authenticated`
- Operation: `UPDATE`
- With check: `auth.uid() = user_id`

**Policy 4: Delete own entries**
- Name: `journal_entries_delete_own`
- Definition: `auth.uid() = user_id`
- Role: `authenticated`
- Operation: `DELETE`

### 4.3 Policy for `incidents` table

1. Click on the `incidents` table
2. Click **RLS** → **Add Policy**
3. Add these policies:

**Policy 1: Select own incidents**
- Name: `incidents_select_own`
- Definition: `auth.uid() = user_id`
- Role: `authenticated`
- Operation: `SELECT`

**Policy 2: Insert own incidents**
- Name: `incidents_insert_own`
- Definition: `auth.uid() = user_id`
- Role: `authenticated`
- Operation: `INSERT`
- With check: `auth.uid() = user_id`

**Policy 3: Update own incidents**
- Name: `incidents_update_own`
- Definition: `auth.uid() = user_id`
- Role: `authenticated`
- Operation: `UPDATE`
- With check: `auth.uid() = user_id`

**Policy 4: Delete own incidents**
- Name: `incidents_delete_own`
- Definition: `auth.uid() = user_id`
- Role: `authenticated`
- Operation: `DELETE`

### 4.4 Policy for `incident_links` table

1. Click on the `incident_links` table
2. Add these policies:

**Policy 1: Select own links**
- Name: `incident_links_select_own`
- Definition: `auth.uid() = user_id`
- Role: `authenticated`
- Operation: `SELECT`

**Policy 2: Insert own links**
- Name: `incident_links_insert_own`
- Definition: `auth.uid() = user_id`
- Role: `authenticated`
- Operation: `INSERT`
- With check: `auth.uid() = user_id`

**Policy 3: Delete own links**
- Name: `incident_links_delete_own`
- Definition: `auth.uid() = user_id`
- Role: `authenticated`
- Operation: `DELETE`

### 4.5 Policy for `threads` table

1. Click on the `threads` table
2. Add these policies:

**Policy 1: Select own threads**
- Name: `threads_select_own`
- Definition: `auth.uid() = user_id`
- Role: `authenticated`
- Operation: `SELECT`

**Policy 2: Insert own threads**
- Name: `threads_insert_own`
- Definition: `auth.uid() = user_id`
- Role: `authenticated`
- Operation: `INSERT`
- With check: `auth.uid() = user_id`

**Policy 3: Delete own threads**
- Name: `threads_delete_own`
- Definition: `auth.uid() = user_id`
- Role: `authenticated`
- Operation: `DELETE`

### 4.6 Policy for `user_corrections` table

1. Click on the `user_corrections` table
2. Add these policies:

**Policy 1: Select own corrections**
- Name: `user_corrections_select_own`
- Definition: `auth.uid() = user_id`
- Role: `authenticated`
- Operation: `SELECT`

**Policy 2: Insert own corrections**
- Name: `user_corrections_insert_own`
- Definition: `auth.uid() = user_id`
- Role: `authenticated`
- Operation: `INSERT`
- With check: `auth.uid() = user_id`

### 4.7 Policy for `audit_log` table

1. Click on the `audit_log` table
2. Add these policies:

**Policy 1: Select own audit logs**
- Name: `audit_log_select_own`
- Definition: `auth.uid() = user_id`
- Role: `authenticated`
- Operation: `SELECT`

**Policy 2: Insert own audit logs**
- Name: `audit_log_insert_own`
- Definition: `auth.uid() = user_id`
- Role: `authenticated`
- Operation: `INSERT`
- With check: `auth.uid() = user_id`

**Success:** 22 RLS policies added ✅

---

## Step 5: Get Your Credentials

### 5.1 Get Supabase URL
1. Click on **Settings** (gear icon) in left sidebar
2. Click **API** tab
3. Find **Project URL**
4. Copy the URL (looks like: `https://zwuqdfjbzztquwyzlivy.supabase.co`)

### 5.2 Get Anon Public Key
1. Still in **Settings → API**
2. Find **Project API keys**
3. Under "Anon public" section, copy the key (long string starting with `eyJ...`)

**Note:** Never share the Service Role Key!

---

## Step 6: Configure Environment Variables

### 6.1 Update `.env.local`
1. In VS Code, open `.env.local` from the THREAD project root
2. Update with your credentials:
   ```bash
   VITE_SUPABASE_URL=https://zwuqdfjbzztquwyzlivy.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-public-key-here
   VITE_APP_NAME=THREAD
   VITE_APP_ENV=development
   ```
3. Save the file

### 6.2 Test Local Connection
1. Run the development server:
   ```bash
   npm run dev
   ```
2. Open browser to `http://localhost:5173`
3. Try to sign up with a test email
4. If successful, you should see the app load after signup
5. If you get errors, check browser console (F12) for Supabase connection issues

---

## Step 7: Verify Everything Works

### 7.1 Test Signup Flow
1. Visit `http://localhost:5173`
2. Click "Get Started"
3. Click "Sign Up"
4. Enter test email: `test@example.com`
5. Enter password: `TestPassword123!`
6. Click "Sign Up"
7. After signup, you should be in the app (see "Today" page)

### 7.2 Test Data Creation
1. Create a journal entry
2. Add some text
3. Click "Save"
4. Entry should appear in Today page
5. Check Supabase Table Editor → `journal_entries` table
6. You should see your entry with your user_id

### 7.3 Test Multi-Tab Sync
1. Open a second tab: `http://localhost:5173`
2. Sign in with same test email
3. Create an entry in Tab A
4. **Expected:** Entry appears instantly in Tab B
5. If this works, real-time sync is working! ✅

---

## Step 8: Enable RLS - Final Confirmation

Go back to Supabase dashboard and verify all tables have RLS enabled (look for green lock icons in Table Editor).

---

## Troubleshooting

### "Policy not found" error
- **Solution:** Make sure you created the RLS policy before trying to access the table
- RLS blocks all access until policies are added

### "Failed to insert row"
- **Solution:** Check that the user_id column value matches `auth.uid()`
- The API layer should handle this automatically

### Connection refused error
- **Solution:** Double-check your environment variables
- Make sure `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are correct
- Restart the dev server after updating `.env.local`

### Real-time sync not working
- **Solution:** Make sure RLS policies are enabled
- Check browser console (F12) for Supabase errors
- Verify real-time subscriptions are enabled in Supabase

---

## Security Checklist

- ✅ Database schema deployed
- ✅ RLS enabled on all 7 tables
- ✅ 22 RLS policies configured
- ✅ Users can only access their own data
- ✅ Environment variables configured
- ✅ `.env.local` added to `.gitignore` (never commit secrets!)
- ✅ No service role key in client code

---

## Next Steps

After completing this setup:

1. **Test thoroughly** - Run full test suite and manual testing
2. **Deploy to Vercel/Netlify** - Follow DEPLOYMENT_READY.md
3. **Configure environment variables** in your hosting platform
4. **Monitor logs** in Supabase dashboard

---

## Support

- Supabase Docs: https://supabase.com/docs
- THREAD Repository: https://github.com/CurlyCr8tive/THREAD
- Deployment Guide: See `DEPLOYMENT_READY.md`

**Setup Complete!** 🎉
