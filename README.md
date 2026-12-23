# Payroll System (Supabase)

Multi-tenant payroll web app. Sign in with a Supabase account; data lives in the Supabase database.

Files: index.html (the app), manifest.webmanifest, sw.js, icon-192.png, icon-512.png.

Host these at the top level of an https site (for example GitHub Pages).
The app needs an internet connection, because it reads and saves data in Supabase.
The publishable key inside index.html is meant to be public. Never add a secret or service_role key to it.
When you upload a new index.html, change the version name in sw.js (for example payroll-v6 to payroll-v7).
update
