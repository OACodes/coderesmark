# Frontend Workflow

> **What this file is**: how the popup is built, reviewed, and shipped. It replaces the earlier
> version of this document, which prescribed shadcn/ui, Radix, Framer Motion, React Hook Form,
> Zod, Zustand, Storybook, Vitest, Playwright and TypeScript. None of that is installed, and
> this sprint does not add it. If a future sprint adopts one, it earns its place here first.

## 1. Stack (what is actually installed)

| Layer | Choice | Version | Notes |
| --- | --- | --- | --- |
| UI runtime | React | 18.3 | `react`, `react-dom` only |
| Build | Vite | 5.4 | `base: './'`, single entry, `fixAssetPaths` plugin rewrites `/assets/` → `./assets/` |
| Styling | Tailwind CSS | 3.4 | tokens in `tailwind.config.js`; no `darkMode` key |
| Icons | lucide-react | latest | **the only dependency added this sprint** |
| Animation | CSS transitions | — | no library |
| Fonts | Newsreader + Inter, self-hosted woff2 | — | `src/fonts/`, OFL |
| Testing | None automated | — | see §8 review loop |
| Types | Plain JS + JSDoc on exported helpers | — | no TypeScript |

**Not used this sprint, on purpose**: shadcn/ui, Radix, Framer Motion, React Hook Form, Zod,
Zustand, Storybook, Vitest, Playwright, TypeScript, `clsx`/`tailwind-merge`. Six primitives do
not justify a component framework in a 400px popup.

## 2. Real file layout

```
extension/
  manifest.json                  # popup: popup/dist/index.html, icons added in ticket 10
  icons/                         # 16/32/48/128 png (ticket 10)
  background/index.js            # message handlers + API calls; the contract owner
  content/index.js               # title, favicon, meta extraction
  popup/
    index.html                   # light critical CSS, local font preloads, 400x600
    src/
      main.jsx                   # createRoot
      App.jsx                    # state router + composition root only
      index.css                  # tokens, @font-face, base layer, ::selection, scrollbar
      mark.svg
      fonts/                     # Newsreader-Regular/SemiBold, Inter-Regular/Medium (woff2)
      lib/
        messages.js              # thin wrapper over chrome.runtime.sendMessage
        format.js                # relative time, hostname, clamp helpers
      hooks/
        useSession.js            # auth status, sign in, sign out
        useBookmarks.js          # list, save, delete, classify polling
        useShortcuts.js          # global key handling + row selection
      primitives/
        Button.jsx  IconButton.jsx  Field.jsx
        Select.jsx  Dot.jsx         Popover.jsx
      views/
        Header.jsx        SignInPanel.jsx  SaveCard.jsx
        StatusLine.jsx    FilterBar.jsx    BookmarkRow.jsx
        EmptyState.jsx    ErrorPanel.jsx
    dev/                         # fixture harness — never shipped in dist
      index.html                 # harness document, 400px wide
      main.jsx                   # ?state=<name> router, index otherwise
      states.jsx                 # one composition per state
      fixtures.js                # mock bookmarks, categories, tabs
      state-names.js             # the eight names, shared with shots.mjs
      vite.dev.config.js         # separate root, output in dev/dist
      shots.mjs                  # builds, serves, screenshots via CDP
    tailwind.config.js
    vite.config.js
```

Rules: `App.jsx` holds routing and nothing else. Views compose primitives; they may not
restyle raw `<button>`/`<input>` or write hex. Only `index.css` and `tailwind.config.js`
contain colour values.

## 3. Build wiring (easy to break, read before touching)

- `manifest.json` points at `popup/dist/index.html`. The build must land there.
- `index.html` loads the source entry: `<script type="module" src="./src/main.jsx">`. Vite
  injects `./assets/main.js` and `./assets/main.css` into the built HTML. **Never** point the
  source HTML at `./assets/*`: anything at that path is treated as a real input, so a stale
  file there gets bundled and shipped instead of `src/`. That is exactly what happened before
  ticket 1 — `extension/popup/assets/` held a Nov 8 snapshot and `npm run build` copied it
  verbatim; the directory is deleted and must not come back.
- `base: './'` belongs at the **top level** of `vite.config.js`. Inside `build` it is ignored,
  and CSS `url()` references to the fonts come out absolute (`/assets/…`), which a
  `chrome-extension://` page cannot load. The `closeBundle` hook is a second safety net for
  absolute HTML paths.
- Output filenames are fixed (`entryFileNames: 'assets/[name].js'`, `assetFileNames:
  'assets/[name].[ext]'`), so fonts land as `assets/Inter-Variable.woff2` and
  `assets/Newsreader-Variable.woff2` and `index.html` can preload them by name. Rename a font
  and update the preload links with it.
- `index.css` is imported by `main.jsx`. Fonts referenced from CSS are bundled with relative
  URLs, covered by the manifest's `web_accessible_resources`.
- `dist/` is a build artifact. Never edit it, never debug in it. If the popup looks stale,
  check that the built bundle contains a string you just added in `src/`.

## 4. Message bridge

The popup owns no API URL, no token, and no `fetch`. Every call goes through
`chrome.runtime.sendMessage` and the background worker, which is the contract owner
(`extension/background/index.js`).

Existing message types the popup may use:

`GET_AUTH_STATUS`, `GET_CURRENT_TAB`, `LOGIN`, `LOGOUT`, `GET_CATEGORIES`, `GET_BOOKMARKS`,
`CREATE_BOOKMARK`, `DELETE_BOOKMARK`.

Rules:

- **No new message types this sprint.** No new endpoints, no pagination, no new persisted
  settings. `SEARCH_BOOKMARKS` stays unused: filtering is local (see `ui-context.md`).
- Payload and response shapes are whatever `background/index.js` implements. Mirror them; do
  not invent fields, and do not add a second envelope around them.
- Surface `code` values the UI actually branches on: `BOOKMARK_DUPLICATE` (409 → "Already in
  your archive"), auth failures (→ session panel), anything else (→ inline `clay` text).
- Wrap the bridge in `lib/messages.js` so a missing receiver (`chrome.runtime.lastError`) is
  turned into a normal rejected promise instead of an `undefined` reply.
- `GET_AUTH_STATUS` checks a stored token against the API (`GET /bookmarks`) and returns
  `{ authenticated, expired?, offline? }`. API failures carry `SESSION_EXPIRED` (401 after a
  failed refresh) or `NETWORK_ERROR` (fetch failed), so the popup can show the matching
  full-panel state.
- The service worker sleeps. The popup must not assume a warm worker: send a message, handle
  the reply, and never keep in-memory state that only the worker has.

## 5. State model

No store. State lives in `App.jsx` plus three hooks.

```
session   : 'loading' | 'signed-out' | 'signed-in' | 'expired' | 'offline'
tab       : { url, title, favicon } | null
bookmarks : Bookmark[]           (API order: newest first, ≤100)
filter    : { query, categoryId | null }
selection : bookmarkId | null    (keyboard only)
status    : { kind, text }       (drives StatusLine)
```

- Every async result is either data or an error; there is no third "unknown" state.
- After `CREATE_BOOKMARK`, prepend locally, then refetch at 2s/5s/10s while `status === 'pending'`,
  stopping after ~30s. Polling lives in `useBookmarks`, not in a view.
- After `DELETE_BOOKMARK`, remove optimistically and restore the row on failure.
- Filtering is `useMemo` over the loaded list: case-insensitive substring on title, AI summary,
  tags and hostname, and category equality. No debounce needed at 100 rows; do not add a
  request.

## 6. Styling rules

- Tokens only. `bg-paper`, `text-ink-soft`, `border-rule`, `bg-marker` — never `#FBF8F1`.
- Tailwind's default palette is not available in practice: build colour from the tokens in
  `ui-context.md`. If a token is missing, add it to both `index.css` and
  `tailwind.config.js`, then to `ui-context.md`, in the same change.
- No `dark:` variants. `darkMode` is removed from the config.
- Base layer in `index.css`: `html, body, #root { width: 400px; height: 600px }`, paper
  background, ink text, `-webkit-font-smoothing: antialiased`, `::selection` in `marker-wash`,
  8px scrollbar in `rule`.
- Focus: `:focus-visible` gets a 2px `ink` ring with 2px offset. Never `outline: none` without
  a replacement, and never a `marker` ring (1.7:1 on paper).
- Placeholder text uses `ink-quiet`; `ink-mute` is reserved for disabled glyphs only.
- The one exception to "colour only in `index.css` / `tailwind.config.js`" is the critical
  `<style>` block in `index.html`. It exists to stop a white flash before the bundle's CSS
  lands; keep it structural and use the token values, nothing else.
- Hit targets ≥ 28px, and every icon-only control carries an `aria-label`.
- `prefers-reduced-motion` is handled globally in `index.css`, not per component.

## 7. Adding a component

1. Check `ui-context.md` §7 — if a primitive covers it, compose instead of adding.
2. Put it in `views/` (screen-specific) or `primitives/` (reusable, token-driven).
3. Build all of its states, not just the happy path: empty, loading, error, disabled, focus.
4. Add every state to `dev/states.jsx` and shoot it.
5. Run `npm run build`.
6. Update `context/progress-tracker.md`.

A component that needs a new colour, a new font size, or a new radius is a design decision:
update `ui-context.md` first, then the code.

## 8. Review loop (this replaces Storybook and Playwright)

The popup cannot be reviewed by clicking around in Chrome at 400px: states are hard to reach
and the popup closes on blur.

**Fixture harness** — `extension/popup/dev/`, its own Vite root and config, mounting every
state from `ui-context.md` §8 at exactly 400px wide with mock props and no `chrome.*` access.

```
npm run dev:states     # harness at localhost:5174 (or the next free port), ?state=list|empty|signed-out|…
npm run shots          # builds the harness, screenshots every state with installed Chrome
```

`shots.mjs` builds the harness, serves `dev/dist` on a free port, and drives the local Chrome
binary in headless mode over CDP — `--screenshot` alone cannot tell a rendered state from a
blank one. It writes `dev/shots/<state>.png` at 400×600 plus a `<state>@2x.png` variant, checks
the PNG dimensions, and exits non-zero if any state fails to mount, throws a console error or
never loads its fonts. No Playwright, no new dependency.

**Per-ticket verification** — all three, every time:

1. `npm run build` succeeds and `dist/index.html` loads its assets relatively.
2. `npm run shots` shows the ticket's states, and the PNGs are actually looked at.
3. One load-unpacked smoke pass in Chrome for anything touching `chrome.runtime`, storage, or
   the manifest.

Automated tests are deliberately absent this sprint. The harness plus screenshots is the
regression surface; a Vitest setup is a Sprint 2 candidate once `lib/` and `hooks/` grow.

## 9. Debugging notes

- Popups close as soon as they lose focus — keep devtools open in a separate window (`⌥⌘I` on
  the popup, then undock), otherwise every state resets.
- `chrome.runtime.lastError` must be read inside the callback, or Chrome logs an unchecked
  error and the reply is silently `undefined`.
- The service worker's console is separate: `chrome://extensions` → CodeResMark → "service
  worker".
- Local API needs `http://localhost/*` in `host_permissions`; it is already there.
- If fonts do not load, check `dist/assets/*.woff2` exists and the `@font-face` URLs are
  relative after the build.

## 10. Deferred (do not build this sprint)

Recorded here so nobody "helpfully" adds them mid-ticket. Full detail in
`context/progress-tracker.md` → Deferred.

- Server-side search endpoint and its `SEARCH_BOOKMARKS` wiring.
- Asynchronous AI classification queue + worker (the popup currently reads `status` and polls).
- Pagination beyond the 100/50 caps.
- `POST /auth/refresh` and `POST /auth/logout` (the background worker calls both; the API has
  neither).
- Grid view. Persisted `settings.defaultView` is ignored, not migrated.
- Vitest, Playwright, Storybook, TypeScript, any state library.
- Registration inside the popup.

## 11. Component status

Updated as tickets land. `—` means planned, not written.

| Area | File | Status |
| --- | --- | --- |
| Tokens, fonts, frame | `index.css`, `tailwind.config.js`, `index.html` | landed in #1 |
| Router | `App.jsx` | landed in #1; session-expired and offline states added in #3 |
| Header + overflow + `?` | `views/Header.jsx` | landed in #1 (static keys list; hints + Esc order in #9) |
| Sign in / session / offline | `views/SignInPanel.jsx`, `views/ErrorPanel.jsx`, `primitives/Field.jsx` | landed in #3 (form, inline error, session expiry, offline and retry) |
| Save card | `views/SaveCard.jsx` | planned |
| Status line | `views/StatusLine.jsx` | planned |
| List + rows | `views/BookmarkRow.jsx` | planned |
| Filter + chips | `views/FilterBar.jsx` | planned |
| Delete confirm | inside `views/BookmarkRow.jsx` | planned |
| Keyboard | `hooks/useShortcuts.js` | planned |
| Fixtures | `dev/states.jsx`, `dev/shots.mjs` | landed in #2 (all eight states registered; previews here are replaced as their owning tickets land) |
| Icons | `extension/icons/*` | planned |
