# THREAD Supabase Infrastructure Setup - Quick Start

**Project ID:** zwuqdfjbzztquwyzlivy  
**Estimated Time:** 15-20 minutes  
**Difficulty:** Easy (mostly copy-paste)

---

## 🚀 Quick Path (What to Do Now)

### Step 1: Deploy Database Schema (3 minutes)

1. Go to https://app.supabase.com
2. Open your THREAD project
3. Click **SQL Editor** → **New Query**
4. Copy entire contents of **`database-schema.sql`**
5. Paste in SQL Editor
6. Click **Run**
7. ✅ See success message

### Step 2: Enable RLS on All Tables (5 minutes)

1. Click **Table Editor** in left sidebar
2. For each table (7 total):
   - Click table name
   - Click **RLS** icon (lock) in top right
   - Click **Enable RLS**

Tables to enable:
- [ ] users
- [ ] journal_entries
- [ ] incidents
- [ ] incident_links
- [ ] threads
- [ ] user_corrections
- [ ] audit_log

✅ All tables show lock icon

### Step 3: Deploy RLS Policies (2 minutes)

1. Click **SQL Editor** → **New Query**
2. Copy entire contents of **`rls-policies-complete.sql`**
3. Paste in SQL Editor
4. Click **Run**
5. ✅ See "22 policies created" in output

### Step 4: Get Your Credentials (1 minute)

1. Click **Settings** (gear icon) in left sidebar
2. Click **API** tab
3. Find:
   - **Project URL:** `https://zwuqdfjbzztquwyzlivy.supabase.co`
   - **Anon public key:** Long string starting with `eyJ...`

### Step 5: Update Environment Variables (1 minute)

1. Open `.env.local` in VS Code
2. Replace with your credentials:
   ```bash
   VITE_SUPABASE_URL=https://zwuqdfjbzztquwyzlivy.supabase.co
   VITE_SUPABASE_ANON_KEY=your-key-here
   VITE_APP_NAME=THREAD
   VITE_APP_ENV=development
   ```
3. Save file
4. ✅ Restart dev server

### Step 6: Test It Works (3 minutes)

```bash
# Terminal
npm run dev
```

Then in browser:
1. Go to `http://localhost:5173`
2. Click "Get Started" → "Sign Up"
3. Email: `test@example.com`
4. Password: `Test123!@`
5. Click "Sign Up"
6. ✅ You're logged in!

**Test real-time sync:**
1. Right-click tab → "Duplicate Tab"
2. In Tab A: Create a journal entry
3. In Tab B: Entry appears instantly
4. ✅ Real-time sync working!

---

## 📚 Detailed Guides

Need more details? See:

- **[SUPABASE_SETUP_STEP_BY_STEP.md](SUPABASE_SETUP_STEP_BY_STEP.md)** - Full walkthrough with detailed screenshots
- **[SUPABASE_SETUP_CHECKLIST.md](SUPABASE_SETUP_CHECKLIST.md)** - Comprehensive checklist with all phases

---

## 🔑 Important Files

| File | Purpose | When to Use |
|------|---------|------------|
| `database-schema.sql` | Create 7 tables + 11 indexes | Deploy once to Supabase |
| `rls-policies-complete.sql` | Create 22 security policies | Deploy once to Supabase |
| `.env.local` | Your local credentials | Update with Supabase keys |
| `.env.local.example` | Example config | Reference only |

---

## ⚠️ Important Security Notes

**DO:**
- ✅ Keep `.env.local` local (never commit)
- ✅ Use only the "Anon public" key in front-end code
- ✅ Keep Service Role Key secret (server-only)

**DON'T:**
- ❌ Never commit `.env.local`
- ❌ Never use Service Role Key in browser code
- ❌ Never share credentials in Slack/email
- ❌ Never put real passwords in example files

---

## 🐛 If Something Goes Wrong

**Problem:** Connection refused  
→ Make sure `.env.local` has correct credentials  
→ Restart dev server after updating  

**Problem:** "Policy not found" error  
→ Make sure RLS policies were deployed  
→ Run `rls-policies-complete.sql` in SQL Editor  

**Problem:** Signup fails  
→ Check Supabase Auth is enabled  
→ Check F12 console for Supabase errors  

**Problem:** Real-time sync slow  
→ Check browser console for errors  
→ Verify RLS policies are correct  

---

## ✅ Success Checklist

After completing all 6 steps above, you should have:

- [ ] Database schema deployed (7 tables visible)
- [ ] RLS enabled (lock icons visible)
- [ ] RLS policies deployed (22 total)
- [ ] Environment variables configured
- [ ] Dev server running locally
- [ ] Can sign up and create entries
- [ ] Real-time sync working (entries appear instantly in second tab)

If all checks pass: **You're ready to deploy to Vercel/Netlify!** 🚀

---

## 🎯 Next Steps

1. **Local Testing Complete?** → Proceed to Step 2
2. **Ready to Deploy to Cloud?** → See [DEPLOYMENT_READY.md](DEPLOYMENT_READY.md)
3. **Deploy to Vercel?** → See Deployment guide
4. **Deploy to Netlify?** → See Deployment guide

---

## 📞 Support

- **Supabase Help:** https://supabase.com/docs
- **GitHub Issues:** https://github.com/CurlyCr8tive/THREAD/issues
- **This Guide:** Located in THREAD repository root

---

**You got this! 💪**  
**15 minutes and you'll be ready to deploy!**
