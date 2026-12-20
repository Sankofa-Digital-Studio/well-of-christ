# Well of Christ: unified study preview

The home page is the only app shell. Its main navigation uses the following links:

- `/#kingsmen`: devotional week, The Well, themes, Scripture references, practice, studio and saved studies.
- `/#manual`: the Kingdom Manual and its existing lessons, including the Manual's language switch.
- `/#map`: the existing Neural Map. Its **Open study** control leads into Kingsmen and then into a devotional week. The Manual also links directly to The Well and the map.

The old `/ministry.html` entry redirects to `/#manual`. There is no backend, login or giving flow in this preview. Draft archives, recordings, the standalone Atlas and transcripts are not shipped. Reflections, bookmarks and preferences remain local to the current browser origin; opening a different hostname does not migrate them.

## Review checklist

Run lint, the built-in Node test suite and the Vite build. Serve `dist` and verify at narrow and desktop widths:

1. Kingsmen → Manual → Neural Map → **Open study** → **Open devotional week** without a new shell.
2. Manual → Architecture of the Well → browser Back, and reload at each of the three section links.
3. Visit the old Manual URL; confirm it lands in the shared shell.
4. Use the theme selector and exact-Scripture filter on the map. Reload a synthetic saved reflection and confirm shared light/dark mode across sections.
5. At 360 CSS pixels, all main navigation links remain visible, the graph fits its card and the whole page has no horizontal overflow.
