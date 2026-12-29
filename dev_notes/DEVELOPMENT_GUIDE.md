# Build, verify and release

Use [fork setup](../CONTRIBUTING.md), the [board](ROADMAP.md), [content rules](CONTENT_GUIDE.md) and [illustrated manual](../docs/USER_GUIDE.md). Earlier UI decisions are in the [archive](archive/README.md).

## What runs where

| Surface | Implementation | Data boundary |
| --- | --- | --- |
| Public study | index.html, src/ReadingRoom.jsx, src/kingsmen/app.js, study-data.json and well-guide.json | Public theme metadata. Weekly work and bookmarks are readable in one browser profile. |
| Bible Manual and legacy ministry.html | React components, src/data/manual-data.js | Lesson exercises stay unencrypted. Neither sign-out nor locking Atlas removes them. |
| Personal Atlas | src/Research.jsx, #research | Encrypted in the current browser and origin. No account recovery or cross-device sync. |
| Offline study | vite.config.js and src/study-sw.js | Generated public asset list. Never add the API, Leadership or private records. |
| Leadership | public/leadership/ and api/woc-leadership.js | [Separate server configuration](../ops/leadership/README.md). No credentials for a public build. |

Keep Living Word, private Python/SQLite data, exports and unlicensed sources outside the public edition. Preview and production have separate browser storage.

## Reproduce the checks

Use Node 22 and the committed npm lockfile. Start interactive work with `npm run dev`. Run the following in a clean checkout. The browser suites use loopback servers, isolated storage and synthetic records.

```sh
npm ci
node --check src/kingsmen/app.js
npm run lint
npm test
npm run build
npm run test:assets
npx playwright install chromium
npm run test:e2e
npx cypress install
npm run test:cypress
```

For upgrade and rollback, build the previous tagged version in a separate worktree. Keep both dist directories. With the new checkout active, run `node tests/upgrade-rollback.mjs ../previous/dist dist`. The two workers must have different cache keys. The test swaps the two builds on one loopback origin and checks synthetic drafts, encrypted entries, offline reload and an unrelated cache in both directions.

## Promote and recover

1. Review the complete diff, version pair, public dataset, worker list and branch heads. Keep independent changes. Use a reviewed topic branch and require the existing quality gates.
2. Fast-forward dev, then preview. Verify CI and the matching deployment SHA at each stage. Check the root, ministry.html, public manifest, worker and Leadership sign-in page. A bare GET to the Leadership API should reject the method with 405 and private, no-store. Never fetch directory data.
3. After approval, advance main to that same commit. Verify the production deployment and public alias. Compare the release tag, GitHub release and all branch SHAs. Save checks and limitations in the [release epic](https://github.com/Sankofa-Digital-Studio/well-of-christ/issues/11).
4. On regression, stop promotion. With owner approval restore the last verified Vercel deployment and prepare a reviewed revert through the same branches. Retest offline upgrades. Never move a published tag, reset shared history or clear user storage.
5. Record real Android Chrome and iPhone Safari checks last. Use disposable profiles and sample entries. Capture browser and OS versions, install, warm and cold offline launches, reconnect, keyboard, Atlas lock, interrupted save, update and sign-out results. Redact screenshots. Record unknowns separately.
