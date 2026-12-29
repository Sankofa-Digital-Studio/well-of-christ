# Well of Christ: private Leadership Companion
Additive integration into the existing Vite application:
- `public/leadership/` is copied by Vite to the built site, without changing the existing homepage.
- `api/woc-leadership.js` is a server-side Vercel function. No credentials, meeting URLs or contact records belong in source control.
- `ops/leadership/001_leadership.sql` provisions dedicated tables, RLS and an atomic snapshot function in an approved Supabase project. Do not use an unrelated client database.
- `ops/leadership/Sync.gs` sends a private snapshot from the response sheet using Script Properties and a server-side shared secret. The header mapping must be verified before activation.
- Owner access requires a verified Supabase Auth user, seeded as owner by trusted database administrator. Disable public self-sign-up or ensure email verification and an allowlist; separately provision approved accounts. No invitations are sent by the app.
- Vercel settings (preview first): WOC_SUPABASE_URL, WOC_SUPABASE_KEY (anon JWT), WOC_SUPABASE_SERVICE_KEY (legacy service-role JWT, secret), WOC_SYNC_SECRET (random secret), WOC_LINK_MEET, WOC_LINK_WHATSAPP, WOC_LINK_FORM, WOC_LINK_SHEET, WOC_LINK_CSV. Never put these values in a VITE_ variable or GitHub.
- Sign-in expires in one hour; revocation is checked on each API request. The directory is retrieved on demand; no contact caching. Sheet links are owner-only.
- The PWA shortcut is not a native widget. Do not install unreviewed APKs or claim a native widget is installed.
- Preview can be safely built with no environment variables and no data; API fails closed. Test actual RLS, verified and unverified users, owner/leader access, revoked sessions, duplicate/edited response reconciliation, backup, mobile devices before production.
- No production promotion, configured storage, live sync, or widget deployment is represented by this source.

## Shared-device checks for v1.2.1

Keep the device until sign-out is confirmed. After a network error, reconnect and use **Retry sign-out**. A locked view protects the screen while a server session may still exist. Verify expiry, delayed responses, another open tab and retry with simulated identities in tests/playwright/handoff.spec.mjs. Public hosting checks stop at the static sign-in screen and method rejection. Record live identity, RLS and sync acceptance separately in an authorised isolated environment.
