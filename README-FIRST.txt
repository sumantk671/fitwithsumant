FITWITHSUMANT — COMPLETE WEBSITE PACKAGE

Includes the complete website, updated cloud workout journal, exercise library, authentication files, and Supabase database SQL.

IMPORTANT: KEEP YOUR EXISTING auth-config.js IN GITHUB.
Your live repository already has your real Supabase Project URL and anon/public key. This package intentionally includes auth-config.example.js as a reference, not auth-config.js, so you do not accidentally overwrite your working credentials. Never publish a Supabase service_role key.

A) UPLOAD WEBSITE FILES
1. Extract this ZIP on your computer.
2. Open https://github.com/sumantk671/fitwithsumant
3. Click Add file > Upload files.
4. Select all files inside the extracted folder and drag them into the repository ROOT (not inside a new folder).
5. Commit changes to the main branch.
6. If prompted, replace existing index.html, script.js, styles.css, auth.js, and exercises.js. Keep the existing auth-config.js untouched. The auth-config.example.js file is only a reference.

B) ENABLE CLOUD WORKOUT JOURNAL (ONE-TIME SQL STEP)
1. Open your FitWithSumant project in Supabase.
2. Go to SQL Editor > New query.
3. Open workout_logs_setup.sql from this package, copy all its contents, paste into SQL Editor, and click Run.
4. This creates the workout_logs table and private Row Level Security policies. Each signed-in user can only access their own workout entries.

C) TEST
1. Open https://sumantk671.github.io/fitwithsumant/
2. Sign in, go to MY LOG, add a test workout, and click SAVE WORKOUT.
3. Refresh the page. The entry should still appear.

IMPORTANT NOTES
- The SQL step is separate from the GitHub upload; GitHub cannot execute SQL inside Supabase.
- Existing browser-only workout entries are not automatically migrated to the cloud.
- Never disable RLS or put a service_role key in browser code.
