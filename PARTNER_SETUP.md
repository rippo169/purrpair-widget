# PurrPair — 2-Minute Cloud Sync & Partner Sharing Guide

PurrPair works immediately on your laptop in **Local Mode**. Whenever you're ready to connect **your laptop + your partner's laptop** for instant 24/7 real-time sync (at \$0 forever, with no server to host):

## Step 1: Create 1 Free Supabase Project (2 Minutes)
1. Go to [supabase.com](https://supabase.com) and click **Start your project** (Free tier).
2. Open **SQL Editor → New Query**, paste the contents of `supabase_schema.sql` from this project folder, and click **Run**.
3. Go to **Project Settings → API** and copy:
   - **Project URL** (`https://xxxxx.supabase.co`)
   - **anon public key**

## Step 2: Connect Inside PurrPair
1. Open PurrPair → tap **⚙️ Theme** → scroll to **Real-Time Couple Sync**.
2. Paste your **Project URL**, **Anon Key**, and choose a shared **Couple Room Code** (e.g., `COZY-01`).
3. Click **Connect & Save**. PurrPair automatically writes a `purrpair.config.json` file!

## Step 3: Share the Portable `.exe` Folder with Your Partner
1. Run `npm run dist` (or use the already-built `release/PurrPair-Couple-Widget.exe` / `release/win-unpacked` folder).
2. Place your `purrpair.config.json` right next to `PurrPair-Couple-Widget.exe` and zip it up for your partner.
3. She simply unzips and double-clicks `PurrPair-Couple-Widget.exe`, picks **Partner 2** on the 10-second welcome screen, and your two widgets sync automatically!
