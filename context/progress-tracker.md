# Progress Tracker

Update this file after every meaningful implementation change.

## Current Phase

- Backend API: Core services complete, controllers/routes fully wired, **integration tests complete (96 tests passing)**
- Frontend (Browser Extension): popup redesign approved 2026-12-03 — 10 tickets, plan of record `docs/plans/popup-redesign-v1.md`, design authority `context/ui-context.md`

## Current Goal

- **Unit 1**: Complete - All API endpoints wired and tested
- **Unit 2**: Browser Extension MVP — manifest + background + content script done; popup redesign is the active work

## Completed

- [x] Project scaffold: Express + Mongoose + Redis + JWT + bcrypt
- [x] Environment config: dotenv with `.env.{NODE_ENV}.local` loading
- [x] Database connection with auto-seed of system "Uncategorized" and "General" categories
- [x] User model: username, email, passwordHash, settings (defaultView, autoClassify)
- [x] Category model: userId, name, icon, color, isSystem + indexes
- [x] Bookmark model: userId, url, urlHash (unique per user), title, favicon, category, tags, aiMetadata, status + compound index (userId, status) + text index
- [x] AppError class: operational errors with statusCode + code
- [x] URL normalization: canonical form, blocks dangerous schemes, strips tracking params, sorts query params, lowercases path, keeps trailing slash on root
- [x] URL hashing: SHA-256(userId + normalizedUrl) for per-user dedup
- [x] Auth service: register (transaction: user + default category), login, token generation (access + refresh in Redis)
- [x] Auth controller: register, login → returns { success, message, data: { accessToken, user } }
- [x] Auth routes: POST /api/v1/auth/register, POST /api/v1/auth/login (public)
- [x] JWT verify middleware: Bearer token → req.user = { userId }
- [x] Global error middleware: AppError + Mongoose ValidationError + Duplicate Key (11000) + CastError → { success: false, message, code }
- [x] Category service: CRUD with ownership checks, system category protection, lists include system categories
- [x] Category controller: getAll, getOne, create, update, delete with validation
- [x] Category routes: GET/POST/PATCH/DELETE /api/v1/category (all protected by verifyJWT)
- [x] Category validation: name required ≤50 chars, icon string, color hex format
- [x] Bookmark service: getAllUserBookmarks (capped 100), createBookmark (atomic upsert + dedup), updateBookmark (whitelist), deleteBookmark (atomic), searchBookmarks (text index, capped 50)
- [x] Bookmark validation: separate validators for POST (validateBookmarkInput) and PATCH (validateBookmarkUpdateInput) — PATCH doesn't require URL
- [x] Bookmark controller: 5 methods (getAll, create, search, update, delete) with appropriate validators + service calls
- [x] Bookmark routes: GET/, POST/, GET/search, PATCH/:id, DELETE/:id — all protected by verifyJWT
- [x] App.js mount: `app.use('/api/v1/bookmarks', bookmarkRouter)`
- [x] Git history: commits show incremental feature delivery (auth → category → bookmark utils → bookmark service)
- [x] **Integration Tests (96 tests, all passing):**
  - `tests/integration/auth.test.js` — 12 tests (register, login)
  - `tests/integration/categories.test.js` — 30 tests (CRUD + system category protection)
  - `tests/integration/bookmarks.test.js` — 54 tests (CRUD + search + validation + ownership)
- [x] **Frontend ticket #1 — paper shell, tokens and state router (2026-12-03)**
  - `context/ui-context.md` tokens in `src/index.css`, mirrored in `tailwind.config.js`; default palette, dark mode and blue accent removed
  - Self-hosted Newsreader + Inter variable woff2 in `src/fonts/`; no Google Fonts request; preloaded from `index.html`
  - 400×600 paper frame, 44px header (mark, wordmark, `?` keys popover, overflow menu with sign-out), single scrolling surface
  - `App.jsx` is a state router only: loading / signed-out / signed-in, powered by `hooks/useSession.js` and `lib/messages.js`
  - Primitives added: `Button`, `IconButton`, `Popover`, `Mark`; views: `Header`, `SignInPanel` (placeholder form), `SkeletonRows`
  - **Build defect fixed:** `extension/popup/assets/` was an eight-day-old bundle and `index.html` pointed the build at `./assets/main.js`, so `npm run build` shipped that snapshot instead of `src/`. The directory is deleted; `index.html` now loads `./src/main.jsx`; `base: './'` moved to the top level so font URLs in CSS are relative
  - Deleted `prototype-auth.html`, `prototype-auth-v2.html` and the empty root `index.jsx`
  - Verified: build exits 0, bundle contains new UI strings, no dark/blue tokens or Google Fonts, fonts emitted to `dist/assets/` with relative URLs, signed-out/signed-in/overflow/keys screenshots inspected at 2×
  - Deliberate placeholders (removed by later tickets): disabled "Sign in" button (#3), empty signed-in body (#4/#6), static keys list (#9 adds hints + Esc order)

- [x] **Ticket #1 review + fixes (2026-12-13)**
  - Re-reviewed the built popup inside a real `chrome-extension://` context (CDP, Chrome 158): 400×600 frame, 44px header, both fonts loaded, overflow menu = "Sign out", keys popover inside the frame, no console errors
  - Added `extension/popup/.gitignore` (`node_modules/`, `dist/`) — the extension had no ignore file, so vendor code and build output were stageable
  - `background/index.js` now carries the API's `code` and HTTP `status` through error replies, so `BOOKMARK_DUPLICATE` is reachable by the popup (needed by #4)
  - Narrowed `manifest.json` `web_accessible_resources` from `popup/dist/*` to `popup/dist/assets/*.woff2`; the popup page no longer has a web-accessible HTML context
  - **Re-review 2026-12-13 (PR #11)**: a second click on `?`/`⋯` reopened the panel — the document `mousedown` closed it, then the trigger's `click` reopened it. `Popover` now ignores presses inside its anchoring wrapper; the `?` glyph is 14px, the overflow panel is `role="menu"` with an accessible name, and `lib/messages.js` surfaces `status` alongside `code`
  - Re-verified in the unpacked extension after the fix: both triggers toggle shut, `Esc` closes, 400×600 frame, 44px header, fonts `loaded`, zero console errors. PR #11 merged into `sprint-1/mvp`

- [x] **Frontend ticket #2 — fixture harness + screenshots (2026-12-14)**
  - `extension/popup/dev/` is its own Vite root (`vite.dev.config.js`, port 5174 or the next free port, output `dev/dist`, ignored) so nothing from it can enter the popup build
  - `states.jsx` registers all eight states by name (`loading`, `signed-out`, `empty`, `list`, `filtered-empty`, `session-expired`, `offline`, `unsavable`), reusing the real `Header`/`SkeletonRows`/`SignInPanel`; `fixtures.js` holds six bookmarks, four categories, AI summaries and two tabs
  - `npm run dev:states` serves the harness with an index of states; `npm run shots` builds it, serves it, and screenshots every state at 400×600 plus 2× (16 PNGs in `dev/shots/`)
  - `shots.mjs` drives the installed Chrome over CDP, checks mount, console, fonts and PNG dimensions, and exits non-zero on failure (verified with a deliberately unknown state)
  - Isolation verified: `npm run build` output is unchanged (`index.html`, `main.css`, `main.js`, two woff2) and contains no harness references; the manifest still exposes only the fonts
  - Previews in `dev/` stand in for views owned by later tickets (#3/#4/#6/#7) and are replaced as those land

- [x] **Popup P1 fixes + Impeccable setup (2026-12-19)**
  - Added the `card-title` token (17/23, weight 500) to `tailwind.config.js` and `context/ui-context.md` §3; the save card title now leads the row titles
  - Anchored empty and filtered-empty messages under the card with `mt-14` and a 280px measure; full-panel centring stays only for session-expired and offline, which have no card
  - Signed-out shell now shows an orientation sentence ("Sign in to sync the pages you save.") and no disabled placeholder; fields and submit remain ticket #3
  - Loading state now has `role="status"` text ("Loading your archive…") while the skeleton blocks stay `aria-hidden`
  - List preview now uses `ul` / `li` with an accessible name instead of `h3` items with no parent heading
  - Registration decision recorded: the popup is sign-in only this sprint, with no registration path
  - Impeccable setup finished: global install (v4.13.16), project skill updated, `PRODUCT.md`, `DESIGN.md` and `.impeccable/design.json` written, design hook enabled and wired for `.claude`
  - Verified: `npm run build` exits 0; `npm run shots` regenerated all 16 PNGs in `dev/shots/`; changed states inspected

- [x] **Ticket #2 two-axis review fixes (2026-12-19)**
  - Isolation: the popup's Tailwind config no longer scans `dev/`; the harness has its own `dev/tailwind.dev.config.js` and `dev/postcss.config.js`, so shipped `dist/assets/main.css` carries no dev-only classes (`.mt-14` is gone)
  - `dev/index.html` no longer repeats hex colours; the base layer in `index.css` supplies the frame and tokens. `dev/vite.dev.config.js` imports `node:path` and `node:url`
  - Harness previews aligned with the updated design: category name in `ink` inside row metadata, 7px `clay` dot on session-expired and offline previews, offline helper in `ink-quiet`, and the unsavable card control row removed
  - `shots.mjs` now checks that the mounted `data-harness-state` equals the requested state, not just that something mounted
  - Docs fixed: `ui-context.md` §1, `DESIGN.md` and `.impeccable/design.json` no longer say marker carries the focus ring (the ring is `ink`); the 56px / 280px empty-state anchor rule is recorded in `ui-context.md` §8
  - Follow-up 2026-12-19: `shots.mjs` no longer reads `document.body` before the new page has one; it guards `body`, retries when evaluation fails during navigation, and requires `bodyWidth > 0` before it calls a state ready
  - Follow-up 2026-12-19: `SkeletonRows` now draws three static rows outlined in `rule` on `paper` (`border border-rule bg-paper`) instead of filled `raised` blocks, matching `ui-context.md` §8 and ticket #6; the "outlined skeleton" line in #6 is now done in #2
  - 2026-12-19: ticket #2 merged into `sprint-1/mvp` as PR #12 (`2e63e74`) and issue #2 closed. The branch commits and the new commit carry no AI attribution; the no-AI-attribution rule is recorded in `context/ai-workflow-rules.md`, `~/.claude/CLAUDE.md` and `~/.codex/AGENTS.md`

- [x] **Review decisions applied to docs and tickets (2026-12-19)**
  - Category colour dots dropped from rows and chips; category names are plain `ink` text and `category.color` is ignored. Updated `ui-context.md`, `DESIGN.md`, `.impeccable/design.json`, `docs/design-brief.md`, the redesign plan, the harness row preview, and tickets #6/#7
  - Signed-out mark changed from 28px to 32px in `SignInPanel.jsx`, `ui-context.md` §8, the redesign plan, and ticket #3
  - Zoom clipping accepted and documented as a fixed 400×600 platform limit in `ui-context.md` §4, `DESIGN.md`, the redesign plan, and this tracker
  - Tickets #3, #4, #6, #7, #9 updated on GitHub with the remaining design-review changes: error tonality, unsavable control row, skeleton outlines, category separator, placeholder contrast, curly quotes, popover focus, and token cleanup

- [x] **Frontend ticket #3 — sign-in, session and offline (2026-12-19)**
  - `Field` primitive added (32px, paper fill, rule border, focus ring); global placeholder colour fixed to `ink-quiet`
  - `SignInPanel` now renders the real form: 32px mark, heading, orientation line, visible Email and Password labels, email and password fields, one marker button and one inline `clay` error; sign-in only, no registration
  - `ErrorPanel` added: full-panel session-expired and offline states, 7px `clay` dot, marker action button, `ink-quiet` offline helper, disabled while retrying
  - `useSession` owns the session model: loading, signed-out, signed-in, expired, offline; sign-in, sign-out, retry and show-sign-in actions; listens for `AUTH_CHANGE` expiry events
  - Background worker: `GET_AUTH_STATUS` validates a stored token with the API and reports `expired` or `offline`; failed `fetch` throws `NETWORK_ERROR`; failed refresh throws `SESSION_EXPIRED`; login opts out of the refresh path so wrong credentials stay inline errors; login stores the refresh token only when present
  - `POST /auth/login` and `/auth/register` now include `refreshToken` in the response data
  - Harness previews for signed-out, session-expired and offline now mount the real `SignInPanel` and `ErrorPanel`
  - PR #13 review fixes: `showSignIn` clears the header's sign-out state; `logout` skips the refresh path
  - Verification: `npm run build`, `npm run shots` (16 PNGs, all eight states viewed at 2×), unpacked-extension smoke in Edge via CDP against a mock API on `localhost:3000` (14/14 checks: inline wrong-password error, no-reload sign-in, sign-out clears tokens, offline Retry recovery, session-expired and Sign in again, local token expiry)
  - PR #13 merged into `sprint-1/mvp` (2026-12-19) and issue #3 closed
  - `.impeccable/` removed from all branch history and force-pushed; root `.gitignore` ignores it and the never-commit rule is in `CLAUDE.md`, `context/ai-workflow-rules.md`, `~/.claude/CLAUDE.md` and `~/.codex/AGENTS.md`

## In Progress

- [ ] Frontend redesign: popup rebuild per `docs/plans/popup-redesign-v1.md` — **tickets #1, #2 and #3 merged; ticket #4 next** (10 tickets total)

## Next Up

1. **Ticket #4 — save card** — prefilled editable title, category select, tags, duplicate 409, unsavable pages.
2. **Tickets #5/#6** — classification status line; bookmark rows and list.
3. **Tickets #7/#8/#9** — filter and chips; inline delete; keyboard and `?`.
4. **Ticket #10 — identity** — mark at 16/32/48/128, manifest icons, favicon fallback.
5. **Backend follow-ups** — AI classification worker; `POST /auth/refresh`; `POST /auth/logout`.
6. **CI/CD** — GitHub Actions workflow (build + artifact assertion) — deferred to Sprint 2.

## Frontend Plan (approved 2026-12-03)

- **Plan of record**: `docs/plans/popup-redesign-v1.md`
- **Design authority**: `context/ui-context.md` — calm warm archive, light only, 400×600, six primitives
- **Build workflow**: `context/frontend-workflow.md` — fixture harness + Chrome screenshots; no shadcn/Radix/Framer/Storybook/Vitest/TypeScript this sprint
- **Brief**: `docs/design-brief.md` — references (Readwise Reader primary; Raindrop mechanics only; Bear type craft) and rejected directions
- **Tickets**: published as GitHub issues #1–#10 with native blocking edges. #1 (paper shell) is the only startable ticket; #9 waits on #7 and #8; the frontier runs 1 → 2 → 3 → 4 → (5, 6) → (7, 8) → 9, with 10 open from #1 onward
- **Replaces**: dark theme, blue accent, grid view, save/list switching, `confirm()`/`alert()` deletes, Google Fonts request, dead `SEARCH_BOOKMARKS` call, `setView(settings.defaultView)` on login

## Deferred (approved, do not build this sprint)

- [ ] **Server-side search in the popup** — `GET /api/v1/bookmarks/search` exists (full-text, capped 50, relevance-sorted) but reorders and drops rows, which fights the newest-first list. The popup filters locally over the ≤100 loaded bookmarks instead. Wire it in Sprint 2 together with ranking + pagination.
- [ ] **Asynchronous classification queue + worker** — today bookmarks sit at `status: 'pending'` and the popup refetches at 2s/5s/10s until they leave it. A queue-backed worker takes classification from seconds to milliseconds and removes the polling. Sprint 2.
- [ ] **`POST /auth/refresh` and `POST /auth/logout`** — `extension/background/index.js` calls both and the API implements neither; the popup currently surfaces session expiry instead of repairing it. Sprint 2, backend.
- [ ] **Pagination** beyond the 100/50 caps — caps are intentional for the MVP.
- [ ] **Remove `settings.defaultView`** — still persisted by the API, now ignored by the UI; removal is a backend change.
- [ ] **Grid / block view (Are.na-style)** — dropped for this design; revisit only on request.
- [ ] **Test tooling** (Vitest, Playwright, Storybook, TypeScript) — the fixture harness is the review surface; revisit when `lib/` grows or a regression escapes.

## Open Questions

- **AI Classification**: Which LLM provider? (OpenAI API key in env → `OPENAI_API_KEY` already defined but unused). What prompt template? How to handle rate limits/retries?
- **Refresh Token Rotation**: Current implementation stores refresh token in Redis but no refresh endpoint exists. Should rotation invalidate old token? (Security best practice: yes)
- **Favicon Handling**: Currently stored as external URL string. Should extension download and proxy? (MVP: no — store URL only)
- **Pagination**: List endpoints capped at 100/50. Need cursor-based pagination for >100 bookmarks? (MVP: no — caps are intentional)
- **Rate Limiting**: Not implemented. Add express-rate-limit before production?
- **CORS**: Not configured. Extension will need `Access-Control-Allow-Origin` for production domain.
- **HTTPS in Dev**: Extension may need `http://localhost` allowed in manifest `host_permissions`.
- **Registration surface**: Decided 2026-12-19: the popup is sign-in only this sprint and has no registration path. `POST /api/v1/auth/register` stays API-only; revisit in Sprint 2.
- **Category shape**: the bookmark document stores `category`, and `bookmarks` are populated for list responses; the old `App.jsx` read `categoryId`. Confirm the populated shape before the rows render the category name; the category colour is ignored and there is no dot. Degrade to `ink-quiet` rather than crash.
- **Extension icons**: `extension/manifest.json` declares neither `icons` nor `action.default_icon`. The mark is drawn in ticket 10.
- **Category chip order**: API order only; no user-defined ordering exists.

## Architecture Decisions

- **Per-user URL dedup via SHA-256(userId + normalizedUrl)** — not cross-user. Privacy: same URL saved by two users = two different hashes. No cross-user lookup possible. (Decided in `hashUrl.js` comments + `bookmark.model.js` unique index)
- **Atomic upsert with findOneAndUpdate(upsert:true)** — eliminates TOCTOU race on double-save. `lastErrorObject.updatedExisting` detects duplicate → 409. (Implemented in `bookmark.service.js:createBookmark`)
- **System "Uncategorized" category** — seeded on startup, `isSystem: true`, immutable. Every bookmark gets a category (fallback in service). (Implemented in `seed.js` + `bookmark.service.js`)
- **Update whitelist (UPDATABLE_FIELDS)** — only title, tags, category, favicon writable. System fields protected. (Implemented in `bookmark.service.js`)
- **Text index for search** — on title, aiMetadata.summary, tags. No vector/semantic search in MVP. (Defined in `bookmark.model.js`)
- **JWT access + refresh tokens** — access short-lived, refresh 7d in Redis. No rotation yet. (Implemented in `auth.service.js`)
- **Transaction for register** — user + default "General" category created atomically. (Implemented in `auth.service.js:register`)
- **Frontend is light-only** — cream paper + ink + one highlighter; no dark mode, no blue, no theme toggle. Tokens in `index.css` + `tailwind.config.js`, authority in `context/ui-context.md`. (2026-12-03)
- **Single scrolling surface** — save card, status line, filter and list on one screen; grid view deleted and `settings.defaultView` intentionally ignored rather than migrated. (2026-12-03)
- **Filtering is client-side** over the ≤100 list returned by `GET /bookmarks`; the server search endpoint is deliberately unwired this sprint. (2026-12-03)
- **Classification is polled, not pushed** — refetch at 2s/5s/10s until `status` leaves `pending`, consistent with the no-real-time scope. (2026-12-03)
- **Six hand-rolled primitives** on Tailwind tokens; `lucide-react` is the only new dependency; no component library, no animation library, no state library. (2026-12-03)

## Session Notes

- **Branch**: `sprint-1/mvp` (main is behind)
- **Recent commits**:
  - `0f6109e` — feat: bookmark service implemented
  - `bce2415` — feat(api): create bookmark validation logic
  - `7fb600b` — feat URL bookmark utils function added
  - `d61d790` — feat: Category CRUD operations + validator implemented
  - `50933f0` — feat: Category CRUD (nottested), + AppError implementation
- **To resume**: Start with wiring `bookmark.controller.js` (currently empty) and `bookmark.routes.js` (stubs only). Mount in `app.js`. Test with curl.
- **Env file needed**: `api/.env.development.local` with PORT, NODE_ENV, MONGO_URI, REDIS_URL, JWT secrets, OPENAI_API_KEY
- **2026-12-03**: frontend context rewritten (`ui-context.md`, `frontend-workflow.md`, `design-brief.md`, this tracker) and the redesign planned as 10 tickets.
- **2026-12-03 (later)**: ticket #1 landed — paper shell, tokens, self-hosted fonts, header, state router; old dark `App.jsx` replaced. Build wiring fixed (it had been bundling a stale `popup/assets/` snapshot). Next: ticket #2 harness, which everything after it depends on for review evidence.
- **2026-12-13**: ticket #1 review passed its acceptance criteria in a real extension context; three non-visual issues fixed (popup `.gitignore`, worker error `code`/`status` passthrough, narrowed `web_accessible_resources`). Ticket #2 starts only after sign-off.
- **2026-12-19**: ticket #2 merged (PR #12) after the two-axis review fixes, skeleton outline change and screenshot race fix. Ticket #3 is next.
- **Teaching workspace**: `MISSION.md`, `RESOURCES.md`, `lessons/0001-ticket-to-merge.html`, `reference/0001-delivery-pipeline.html`, `learning-records/0001-ticket-to-merge-baseline.md`, `assets/lesson.css` (this machine's learning loop, not part of the extension build).