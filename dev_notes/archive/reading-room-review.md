# Reading Room design review

Well of Christ's study functions remain in one shared workspace. The new landing page uses a navy, paper and brass palette, one primary devotional action, and an original well illustration. This review does not add the separate Atlas archive, audio transcription, giving, accounts or a backend.

## Component provenance

Selected Visual Template Library source at `dca87d106ceedd0d2843c111829dab60495edb1c` is committed in `src/vendor/sankofa-ui` as the approved component subset. The following library code is used as-is:

| Library component | Actual placement | Host treatment |
| --- | --- | --- |
| ApplicationShell | Every view, including landing, devotional, manual and map | Shared page background and brand mark; retains its skip link and single main landmark |
| ResponsiveNavigation | Rendered by ApplicationShell | Desktop sidebar and a single mobile row of four links; active state and a visible focus ring |
| Card | Three entry routes on the landing page | Shared baselines, equal desktop card heights, internal spacing and text that wraps |
| Button | Start devotional and toggle colour theme | Touch target sizing and host tokens; focus retained |
| BlockingBusyOverlay | App initialization | Brand-colored status, app inert until ready; no artificial minimum wait |
| SiteFooter | The end of every view | Shared study links and plain-language browser storage notice |
| Overlay inert and next-paint utilities | Behind the startup overlay; no separate visual element | Waits for paint with the library fallback, then clears inert |

The illustration, compact study-tool selector, icon-only arrows and swipe handling are Well of Christ code, not claimed as Library components. Movement panels use a stable-height scrollable reading area; the devotional title and reading area keep their place as prompts change. Older Manual and Kingsmen content remain intact, and no library archive or source maps ship.

## Verification

Use `npm run lint`, `node --test tests/kingsmen-data.test.mjs` and `npm run build`. Browser review: test document width, word-fit and navigation at 320, 360, 390, 768 and 1440 CSS pixels; simulate a slow initialization to ensure the loader blocks interaction and releases cleanly. Check arrows and horizontal swipe on the devotional and guided movement screens, and measure the reading pane before and after. Verify signed-out access on the exact Vercel candidate before sharing the link. Screenshots and testing details are delivered in the review report.
