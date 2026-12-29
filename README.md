# Well of Christ | Kingsmen

[Open Well of Christ](https://well-of-christ.vercel.app/) · [Illustrated user manual](docs/USER_GUIDE.md) · [v1.2.1](docs/v1.2.1.md) · [Release board](dev_notes/ROADMAP.md) · [Fork and contribute](CONTRIBUTING.md)

Kingsmen is the public devotional and connected study edition, derived from `kingsmen_devotional_study_neural_theme_network.html`. The existing Kingdom Manual remains at `ministry.html`. Living Word v9.2 is a separate private Python/SQLite edition and is not part of the public build.

## Run

Use Node.js 22 and npm.
```sh
npm ci
npm run dev
npm run build
npm run preview
```
No Python server, token or database is needed for the public app. Publish the Vite `dist/` directory with a static host. No deployment is claimed until a hosted smoke test passes.

## Study features

Architecture of the Well guided journey (four zones, four movements and a final challenge), devotional week, six-day reflections, golden thread, theme archive, Scripture-reference search, interactive neural map with evidence labels, bookmarks, reference practice and downloadable Word Studio cards. Personal Atlas on `/#research` encrypts journal entries in this browser. Weekly drafts, Manual exercises, map selections and bookmarks remain readable in the same browser profile. Locking Atlas or signing out of Leadership leaves those study drafts in place. No cross-device sync is provided.

If a save warning appears, copy the unsaved text somewhere safe before leaving. When storage is available again, use Retry save for a lesson or Save draft for the week. A damaged or changed record is preserved. Avoid clearing site data, which can permanently remove the journal.

The public dataset projects only these records from the original HTML. 23 themes, 184 Scripture-reference records and 94 evidenced links. No raw group messages, member names, activity analytics or Bible quotation text. Inferred theme titles are marked. Public-facing review of content rights remains required.

## Documentation

- [Vision](dev_notes/THEOLOGY_AND_VISION.md)
- [Development](dev_notes/DEVELOPMENT_GUIDE.md)
- [Content governance](dev_notes/CONTENT_GUIDE.md)
- [Roadmap](dev_notes/ROADMAP.md)
- [Contributing](CONTRIBUTING.md) · [Security](SECURITY.md) · [Support](SUPPORT.md)

Follow the full checks below and the [release runbook](dev_notes/DEVELOPMENT_GUIDE.md). Licence remains pending owner approval.

## Leadership Companion

Open /leadership/ for the sign-in screen. The directory and RSVP integration require a separately configured server API. See [operator setup](ops/leadership/README.md). Never add contact records or private study material to the public build.

If sign-out is unconfirmed, keep the device with you, reconnect and select Retry sign-out. The client stays locked until the server confirms the session has ended.

Run npm test for the public study and leadership access tests. The production URL is https://well-of-christ.vercel.app.

## Study release checks

Run `npm ci` with Node 22. Install Chromium with `npx playwright install chromium` and the matching Cypress binary with `npx cypress install`. All browser checks use local previews of the production build and synthetic state.

- `npm test` runs unit and isolated component tests.
- `npm run build && npm run test:assets` checks the offline shell, manifest, cache changes, static output and simulated API boundaries.
- `npm run test:smoke` runs the short Playwright checks.
- `npm run test:e2e` runs the full Playwright suite, including isolated synthetic storage, handoff and recovery cases. Keep the loopback base URL and use a clean browser context.
- `npm run test:cypress` starts a loopback preview for Cypress and closes it after testing.
