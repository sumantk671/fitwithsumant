FITWITHSUMANT — PERSONAL FITNESS WEBSITE

Included files:
- index.html: complete website content
- styles.css: responsive styling and layout
- script.js: mobile navigation and automatic copyright year

Preview locally:
1. Extract the ZIP file.
2. Open index.html in Chrome, Edge, Safari or Firefox.
3. An internet connection is needed for Google Fonts and the Unsplash photos.

Free publishing with GitHub Pages:
1. Sign in to GitHub and create a PUBLIC repository named fitwithsumant.
2. Upload index.html, styles.css and script.js to the repository root.
3. Open repository Settings > Pages.
4. Under Build and deployment, choose Deploy from a branch.
5. Select branch main and folder /(root), then Save.
6. GitHub will publish the site at https://YOUR-USERNAME.github.io/fitwithsumant/.

Before publishing:
- Confirm the YouTube channel URL https://www.youtube.com/@FitWithSumant is correct.
- Add your real Instagram profile link when ready (the current button is marked Coming Soon).
- Replace the stock fitness photos with your own photos for a more personal brand identity.

The website is static and does not collect visitor data or require paid hosting.


USER LOGIN / SIGNUP SETUP (FREE)
1. Create a free project at https://supabase.com.
2. In Supabase, open Project Settings > API. Copy the Project URL and anon/public key.
3. Open auth-config.js and replace YOUR_SUPABASE_PROJECT_URL and YOUR_SUPABASE_ANON_KEY with those values.
4. In Supabase Authentication > URL Configuration, add your deployed website URL to Site URL and Redirect URLs.
5. Deploy the whole folder again. Users can now sign up and log in with email/password.

The login form is included, but real accounts are NOT active until you complete the Supabase setup above. Do not put a service_role key in this website. The anon/public key is intended for browser use; enable appropriate Row Level Security policies before storing private user data.


EXERCISE LIBRARY + TRAINING LOG (VERSION 2)
- exercises.js: 25 starter exercise guides across chest, back, shoulders, legs, arms and core. Each guide includes setup, technique, common mistakes, risk-reduction notes and an easier alternative.
- Search and filter exercise guides from the Exercise Library section.
- The training journal saves entries in this browser/device only (localStorage). It is not cloud-synced and may not appear on another device/browser.
- The exercise library is general education, not medical diagnosis or individualized rehab. Sharp pain, numbness, dizziness, persistent pain or a known injury should be assessed by an appropriate healthcare professional.

To publish the updated site, upload ALL files in this folder (including exercises.js and auth files) to the GitHub Pages repository.
