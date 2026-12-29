# Well of Christ release board

[Live issue states](https://github.com/Sankofa-Digital-Studio/well-of-christ/issues?q=is%3Aissue) · [Checks](https://github.com/Sankofa-Digital-Studio/well-of-christ/actions) · [Runbook](DEVELOPMENT_GUIDE.md) · [Manual](../docs/USER_GUIDE.md)

The public Kingsmen study and the private Living Word edition remain separate. WCM-01 established the public projection and contributor guidance. Use this board to plan milestones and the linked issues to record completion and evidence.

## v1.2.1 · Shared devices and reliable study

| Epic | Verified scope | Evidence and remaining work |
| --- | --- | --- |
| [#4 Responsive study](https://github.com/Sankofa-Digital-Studio/well-of-christ/issues/4) | Desktop and phone-sized navigation, keyboard, bounded reading and drafts | [Browser checks](../tests/playwright). Keep physical runs separate. |
| [#6 Public hosting](https://github.com/Sankofa-Digital-Studio/well-of-christ/issues/6) | Static root and existing ministry.html on the corrective preview | Verify public assets again at each promotion. |
| [#9 Study tools](https://github.com/Sankofa-Digital-Studio/well-of-christ/issues/9) | Week switching, Saturday summary, filters, map, bookmarks, practice and card download | [Study checks](../tests/playwright/study-tools.spec.mjs) and [Cypress](../cypress/e2e/study.cy.js). |
| [#5 Storage boundaries](https://github.com/Sankofa-Digital-Studio/well-of-christ/issues/5) | Encrypted Atlas, readable weekly and lesson drafts, failed saves, handoff and private cache exclusions | [Build checks](../tests/storage-boundaries.test.mjs) and [upgrade rehearsal](../tests/upgrade-rollback.mjs). Track reset and export limits. |

[Corrective baseline CI](https://github.com/Sankofa-Digital-Studio/well-of-christ/actions/runs/52381352742) covers 396cbed. For release results check the exact new SHA in Actions. Desktop and phone-sized Chromium use synthetic data.

## v1.3.0 · Proposed next milestone

| Priority | Epic and status | Exit evidence |
| --- | --- | --- |
| P0 | [#11 Release controls](https://github.com/Sankofa-Digital-Studio/well-of-christ/issues/11) · open | Record branch protection and review enforcement, community health, licence decision, hosted rollback procedure and deployment IDs. |
| P1 | [#7 Source provenance](https://github.com/Sankofa-Digital-Studio/well-of-christ/issues/7) · needs owner review | Approved source inventory, rights, private hashes, locators, revisions and duplicate review. |
| P1 | [#8 Study evidence](https://github.com/Sankofa-Digital-Studio/well-of-christ/issues/8) · partial | Verify editorial titles, dates and relationship labels against approved sources. |
| P2 | [#10 Language and offline access](https://github.com/Sankofa-Digital-Studio/well-of-christ/issues/10) · partial | Review English and Sesotho coverage, translation rights and accessible installation. |

Run physical Android Chrome and iPhone Safari checks last. Record OS and browser versions, install, offline restart, reconnection, update and keyboard results with sample data. Do not record device results from browser emulation. No spiritual maturity scoring or unapproved text ingestion.

## Weekly study coverage

[#16 Complete the 52-week plan](https://github.com/Sankofa-Digital-Studio/well-of-christ/issues/16) is a priority for v1.3.0. The public archive contains 23 weekly themes from 3 June through 8 November 2026, 184 Scripture records and 94 connections. The extra Storms reading is outside the numbered archive.

| Slots | Count | Editorial task |
| --- | ---: | --- |
| 1–23 | 23 | Preserve published IDs, citations, dates and bookmarks. |
| 24–31 | 8 | Reconcile the weeks starting 9 November through 28 December. The last week crosses into January. Check approved sources before assigning historical dates. |
| 32–52 | 21 | Review original teaching proposals and decide how the study sequence relates to the next annual theme. |

A 52-week journey spans more than one calendar year if it starts in June. Keep the issue open until all 52 records are approved and the source, date, reference, accessibility and offline checks pass. Never turn a proposed title, lesson example or transcription checkpoint into a historical record.
