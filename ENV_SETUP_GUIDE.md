# Environment Variables Setup Guide

## What You Need for Next.js

Based on your Supabase project, here are the environment variables you need to add in the **Vars section** of v0:

### 1. NEXT_PUBLIC_SUPABASE_URL
**Value:** `https://dzqvycfqjtmdlrrkukvt.supabase.co`

This is your Supabase project URL.

### 2. NEXT_PUBLIC_SUPABASE_ANON_KEY
**Value:** You need to find your **anon/public** key from Supabase dashboard

The key you provided (`sb_publishable_H7nXL0QyLsd18PEGLnCEOg_dE7Vj2JP`) appears to be a publishable key, but we need the **anon key** specifically.

**How to find it:**
1. Go to your Supabase dashboard: https://supabase.com/dashboard/project/dzqvycfqjtmdlrrkukvt/settings/api
2. Look for the section called "Project API keys"
3. Copy the **anon** key (also called **public** key)
4. It should look like: `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...` (much longer than what you provided)

### 3. GEMINI_API_KEY
**Value:** Your Google Gemini API key (you already added this)

---

## What You DON'T Need

- `postgresql://...` - This is for direct database connections, not needed for client apps
- `EXPO_PUBLIC_*` - These are for React Native/Expo apps, not Next.js
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY` - Not a standard Supabase variable

---

## How to Add Variables in v0

1. Click **"Vars"** in the left sidebar
2. Click **"Add Variable"**
3. Add each variable with the name and value exactly as shown above
4. Click **"Save"**

---

## After Adding Variables

Once you've added the correct environment variables, I'll run the database migration scripts to set up your tables!
