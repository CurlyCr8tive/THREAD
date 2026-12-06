# THREAD Deployment Checklist - Database Schema & Authentication

## 🚨 BLOCKER: Database Schema Must Be Deployed First

**Status:** ❌ **NOT YET DEPLOYED**

The 400 error when trying to log in is because the Supabase database tables don't exist yet. You MUST deploy the schema before testing login.

---

## ✅ What's Been Done

- ✅ `.env.local` configured with your Supabase credentials
- ✅ Authentication UI complete (login, signup, password reset)
- ✅ Email confirmation flow ready (once schema is deployed)
- ✅ Password reset functionality implemented
- ✅ Landing page with ambient audio
- ✅ Introduction tutorial

---

## 🔄 NEXT STEPS: Deploy Database Schema

### Step 1: Open Supabase SQL Editor

1. Go to: **https://supabase.com/dashboard/project/zwuqdfjbzztquwyzlivy/sql/new**
2. Click the **SQL Editor** link in the left sidebar
3. Click **New Query** (or the + icon)

### Step 2: Copy & Paste the Database Schema

1. Open this file in the repository: `database-schema.sql`
2. Copy ALL the SQL content (from the top `-- ===` comment to the end)
3. Paste into the Supabase SQL Editor (the large text area)
4. Click the **Run** button

**Expected output:** You should see green checkmarks (✓) for each table creation.

### Step 3: Verify All Tables Were Created

1. In Supabase, go to **Table Editor** (left sidebar)
2. You should see these 7 tables:
   - ✓ users
   - ✓ journal_entries
   - ✓ incidents
   - ✓ incident_links
   - ✓ threads
   - ✓ user_corrections
   - ✓ audit_log

If any tables are missing, run their creation queries again.

---

## 🛡️ Enable Row-Level Security (RLS)

After tables are created, we need to protect user data with RLS policies.

### For Each Table (users, journal_entries, incidents, etc.):

1. Click on the table name in **Table Editor**
2. Click the **Authentication** tab (top)
3. Toggle **Enable RLS** (turn it ON - switch should be blue)
4. Click **New Policy** → **For full customization, use custom policies**

### Policies to Create

Create 4 policies for EACH table (except users - see below):

#### Policy 1: SELECT (Read your own data)
```
Name: "SELECT - user_own_data"
Allowed operation: SELECT
Target roles: authenticated
Using: (auth.uid() = user_id)
```

#### Policy 2: INSERT (Create your own data)
```
Name: "INSERT - user_own_data"
Allowed operation: INSERT
Target roles: authenticated
With check: (auth.uid() = user_id)
```

#### Policy 3: UPDATE (Modify your own data)
```
Name: "UPDATE - user_own_data"
Allowed operation: UPDATE
Target roles: authenticated
Using: (auth.uid() = user_id)
With check: (auth.uid() = user_id)
```

#### Policy 4: DELETE (Remove your own data)
```
Name: "DELETE - user_own_data"
Allowed operation: DELETE
Target roles: authenticated
Using: (auth.uid() = user_id)
```

### Special Policy for `users` Table ONLY

Add this additional policy so new users can create their account row:

```
Name: "INSERT - auth_users_can_create_own_row"
Allowed operation: INSERT
Target roles: authenticated
With check: (auth.uid() = id)
```

---

## ✅ Email Confirmation (Automatic in Supabase)

Once schema is deployed:

1. Users sign up with email & password
2. Supabase automatically sends **email confirmation**
3. User clicks link in email to verify account
4. User can then log in

**No additional code needed!** Supabase handles this automatically.

---

## 🔐 Password Reset Flow

### How it Works:

1. User clicks **"Forgot?"** on login page
2. Enters their email address
3. Receives email with reset link
4. Clicks link (redirects to `http://localhost:5173/?type=recovery&token=...`)
5. App detects recovery token and shows password reset form
6. User enters new password
7. Password is updated in Supabase Auth

### Configuration:

The reset email is sent with redirect to:
```
${window.location.origin}/reset-password
```

Supabase automatically appends the token to the URL.

---

## 🧪 Test Login After Schema Deployment

1. Dev server is running: **http://localhost:5173**
2. Click **"Continue Weaving"** on landing page
3. Test login with your credentials:
   - Email: `Chericeheron@gmail.com`
   - Password: `April051990`

**Expected:** You should:
- See a confirmation email sent to your inbox
- Confirm your email to enable login
- Then be able to sign in and see the app

---

## 🚀 Deployment Timeline

### Phase 1: Database (THIS STEP - Required First)
- [ ] Deploy database schema via Supabase SQL Editor
- [ ] Verify all 7 tables created
- [ ] Enable RLS on each table
- [ ] Create authentication policies

### Phase 2: Testing (After Phase 1)
- [ ] Test signup flow (should receive confirmation email)
- [ ] Test login with confirmed account
- [ ] Test password reset ("Forgot?" button)
- [ ] Verify introduction tutorial shows for new users

### Phase 3: Production (Optional)
- [ ] Configure custom domain
- [ ] Set up email templates (optional)
- [ ] Configure Supabase backups
- [ ] Deploy to production hosting

---

## 📋 Troubleshooting

### "Invalid or expired reset link"
- Reset links expire after 1 hour
- User must click the link quickly
- If expired, user clicks "Forgot?" again

### "Permission denied" on login
- RLS policies might not be configured correctly
- Check that policies use `auth.uid()` correctly
- Ensure "authenticated" role is selected
- Restart dev server after policy changes

### "Table already exists"
- That's OK! Just run the remaining tables
- Or skip that table and run the others

### "Email confirmation not arriving"
- Check spam/junk folder
- Wait 2-3 minutes (Supabase processes emails)
- Resend by signing up again with same email
- In Supabase, check Email settings (Auth → Providers)

---

## 📚 Reference Files

- **`.env.local`** - Supabase credentials (not in git)
- **`database-schema.sql`** - All SQL to deploy
- **`src/lib/supabase.ts`** - Supabase client config
- **`src/lib/auth/useAuth.ts`** - Authentication hook
- **`src/components/LoginForm.tsx`** - Login UI with password reset link
- **`src/components/PasswordResetForm.tsx`** - Password reset form
- **`src/pages/ResetPasswordPage.tsx`** - Reset page component

---

## ✨ Next: What Happens After Login Works

Once login is working:

1. ✅ Email confirmation automatic
2. ✅ Password reset with email link
3. ✅ User journal entries saved to database
4. ✅ Incident records with real-time sync
5. ✅ Pattern recognition across incidents
6. ✅ Full Tapestry, Patterns, and Sanctuary features

---

**Ready to deploy? Start with the SQL Editor step above!** 🚀
