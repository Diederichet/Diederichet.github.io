# Greenville Pilot Planner

The portfolio serves the interface at `/pilot-planner/`. Private entries live in Postgres, not in GitHub Pages, the built HTML, or browser storage. Supabase persists the sign-in session in the browser. Without configuration the public portfolio still works and the planner cannot sign in.

## Configure Supabase

1. In the [Supabase dashboard](https://supabase.com/dashboard), choose **New project**, select your organization, name it (for example, `greenville-pilot-planner`), choose a nearby US region, generate a database password and save it in your password manager. Create the project and wait for provisioning.
2. In **Authentication → Sign In / Providers**, enable **Email** with password sign-in. Turn **Allow new users to sign up** off and save. Leave anonymous sign-ins and other providers disabled. In **Authentication → URL Configuration**, set **Site URL** to `https://ethandiederich.dev/pilot-planner/`. This app uses email/password directly; there is no sign-up, invitation or callback route.
3. In **Authentication → Users → Add user → Create new user**, enter your email and a unique password, select **Auto Confirm User**, and create the user. Copy the new user's UUID. Use the dashboard, not a public sign-up form.
4. In **SQL Editor → New query**, paste all of [001_pilot_planner.sql](../supabase/migrations/001_pilot_planner.sql) and click **Run** once. Keep the Data API enabled and `public` among its exposed schemas (**Integrations → Data API**, or **Settings → Data API**). The migration revokes anonymous table access and checks both the signed-in UUID and an admin-controlled owner flag for every operation.
5. In a new SQL Editor query, replace the placeholder with the UUID from step 3 and run:

   ```sql
   update auth.users
   set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb)
                           || '{"planner_owner":true}'::jsonb
   where id = 'PASTE-OWNER-UUID-HERE'::uuid
   returning id, email;
   ```

   Verify it returned just your account. Mark only this account. If already signed in, sign out and back in to get a fresh token.
6. From **Connect** copy the project URL (`https://<project-ref>.supabase.co`); from **Settings → API Keys** copy the **publishable** key starting with `sb_publishable_`. Do not use the database password, a secret key, a service-role JWT or your owner password as a build variable.

## Public progress for friends and family

Apply the numbered migrations in order in the Supabase SQL Editor. After the base table, [002_guest_progress.sql](../supabase/migrations/002_guest_progress.sql) enables public totals, [003_curriculum_dates.sql](../supabase/migrations/003_curriculum_dates.sql) adds completion dates, and [004_guest_lessons.sql](../supabase/migrations/004_guest_lessons.sql) adds the public lesson cards. If 001–003 are already installed, run only 004. No new key, account, or guest access to the private table is needed.

Share the deployed planner URL using **Copy progress link**. Before login, visitors see logged flight time, completed lesson and milestone counts, and two curriculum cards. The database returns just the totals and the two public catalog IDs; the browser looks up their course, chapter, and lesson titles. No private titles, dates, notes, or finances are returned.

**Just finished** shows the completed catalog item with the latest completion date. For ties, the most recently logged completion wins. Older records without a logged timestamp use curriculum order to break ties. **Up next** shows the first incomplete catalog item in that course, or the first remaining item in catalog order if that course is finished. Explicitly completed courses are skipped. With no completed items, the tracker starts at the first lesson. These cards follow curriculum progress, not weekly study blocks or manually entered lessons. After updating the curriculum snapshot, update the ordered ID lists in a new migration as well.

## Course checklists and completion dates

Run [003_curriculum_dates.sql](../supabase/migrations/003_curriculum_dates.sql) once in the Supabase SQL Editor after the earlier migrations. This adds an optional completion date without changing existing entry dates or guessing when older lessons were finished.

Under **Course progress**, expand a chapter to see the public LMS outline in source order. The December 15, 2026 snapshot includes [Private Pilot Made Easy](https://lms.pilotinstitute.com/class/87/lesson/5510) (33 chapters, 612 items), [Radio Communications Made Easy](https://lms.pilotinstitute.com/class/38/lesson/1479) (7 chapters, 115 items), and [Checkride Made Easy](https://lms.pilotinstitute.com/class/98/lesson/7245) (8 chapters, 59 items). The [catalog](../src/data/pilot-curriculum.json) contains outline metadata, not videos, quiz questions, or answers. It does not automatically update from the LMS.

Items start incomplete. **Mark complete** opens a form with today's Greenville date selected; change the date if needed and save. **Edit completion** lets you correct the date or uncheck **Completed**. These records sync via Supabase, not your Pilot Institute account. Quiz completions count as completed LMS items in the guest lesson total. Existing manually entered lessons and topics remain separate rather than being matched by ambiguous titles. **Add lesson or topic** still works for extras.

**Mark course complete** records a separate, dated milestone. Finishing every item you have entered does not automatically finish the course. To undo course completion, use **Edit course completion**, uncheck **Completed**, and save. A completed course counts once toward public milestones, not lessons; its completion date remains private.

## Local use

1. With Node 24 and npm installed, run `npm ci` from the repo root. Copy [.env.example](../.env.example) to `.env.local` (PowerShell: `Copy-Item .env.example .env.local`). Fill in the two values:

   ```dotenv
   PUBLIC_SUPABASE_URL=https://YOUR-PROJECT-REF.supabase.co
   PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_YOUR_KEY
   ```

2. Run `npm run dev`, then open <http://localhost:4321/pilot-planner/>. Restart the server after changing these values. Sign in with the dashboard-created owner account.
3. Choose **Add starter week** for a Tuesday and Thursday after-work session and a Saturday review using the three Pilot Institute courses. Each block's date, duration, course, notes and completion are editable. Reapplying the template skips existing slots.
4. For a release check, stop the dev server, run `npm run check`, `npm run build`, then `npm run preview` and reopen the route.

## Configure the existing GitHub Pages build

In **Diederichet/Diederichet.github.io → Settings → Secrets and variables → Actions → Variables**, add two **repository variables** named exactly `PUBLIC_SUPABASE_URL` and `PUBLIC_SUPABASE_PUBLISHABLE_KEY` with the same values. These are public build inputs, not credentials for bypassing RLS. The existing [Pages workflow](../.github/workflows/deploy.yml) passes them to Astro's build step. Keep **Settings → Pages → Source** set to **GitHub Actions** and retain the existing custom domain. No server, redirects or second workflow are needed.

After review, deploying the updated workflow on `main` will serve <https://ethandiederich.dev/pilot-planner/>. To apply changed variables after deployment, start a new **Actions → Deploy to GitHub Pages → Run workflow** on `main`; the values are bundled at build time.

## Verify against your configured project

1. Open the planner in two independent browser profiles (or two different browsers). Sign in as the owner in each. In A, open **Notebook → Add entry → Question**, give it a unique title, and save. Switch to B: the title should appear on focus, on reload, or within 30 seconds while visible. Edit the note in B and confirm the edit appears in A.
2. Sign out in B. The public totals and sign-in form should remain after reload, but not the private notebook entry or editor. A should remain signed in. In A, add a temporary Flight journal entry with 75 minutes. Reload B: flight time should increase by 1h 15m without revealing its title. Delete the test flight in A and check the total returns to its previous value. In B, also check the database boundary directly: open DevTools Console, substitute your **public** URL and key, and run:

   ```js
   const response = await fetch('https://YOUR-PROJECT-REF.supabase.co/rest/v1/pilot_records?select=id&limit=1', {
     headers: { apikey: 'sb_publishable_YOUR_KEY' }
   });
   console.log(response.status, await response.text());
   ```

   Expect **401 or 403** with a permission error for `pilot_records`, not a record or an invalid-key error. The same URL/key must have worked for the authenticated test. The hidden UI alone is not evidence of database protection.
3. In A, delete the temporary entry. Sign back in in B and confirm it is gone. Run these checks against the deployed route as well when you choose to publish.
