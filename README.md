# Bible Reading Together — setup

**Stack:** plain HTML/CSS/JS (no build step) + Supabase (auth + Postgres with row-level security). Supabase was chosen over Firebase because per-user isolation is enforced by simple, auditable SQL policies.

## 1. Database (≈5 min)
1. Create a free project at supabase.com.
2. SQL Editor → paste all of `schema.sql` → Run.
3. Authentication → Providers → Email: for the easiest friend sign-up, turn **off** "Confirm email" (or leave on; users confirm via email first).
4. Project Settings → API: copy **Project URL** and the **anon public** key into `config.js`. Never use the `service_role` key.

## 2. Deploy (free, ≈2 min)
Upload this whole folder to **Netlify** (app.netlify.com/drop), **Vercel**, or GitHub Pages. You get one URL. In Supabase → Authentication → URL Configuration, set **Site URL** to that address.

## 3. Share
Send the URL. Everyone signs up with email + password and a display name. On iPhone: Safari → Share → **Add to Home Screen**.

## 4. Test that progress is independent
1. Sign up as Account A (normal window) and tick several readings.
2. Sign up as Account B in a private/incognito window (or another browser). B must show **0%**.
3. Tick one reading in B; A's count must not change. Friends tab shows both percentages.
4. Log out/in, or open on another device: progress persists.
5. Optional: Supabase → Table Editor → `progress` shows rows separated by `user_id`.

## Schedule verification (vs. sbr-E original)
- Source of truth is the JW.org PDF: **364 assignments → 182 two-reading days (Dec 12, 2026 – Jun 11, 2027)**; Jun 12 is a catch-up day.
- Diamonds (◆) and dots (●) were read from the original PDF's page graphics (the checklist PDF has none).
- Discrepancies found in the checklist PDF: (1) Exodus 34-35, 36-38, 39-40 are missing; (2) Luke 14-17/18-19/20-22/23-24 appear as 14-16/17-18/19-21/22-24. The app follows the original. All schedule data is in `schedule.js`.
