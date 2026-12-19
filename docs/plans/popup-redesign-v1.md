# Popup Redesign — v1 Plan

**Status**: approved, ready to implement · **Date**: 2026-12-03 · **Branch**: `sprint-1/mvp`
**Supersedes**: the dark grid/list popup described in the old `context/frontend-workflow.md`

This plan covers the Chrome MV3 popup only (`extension/popup/`). It first rewrites the context
docs that describe the frontend, then defines the new UI, then slices the build into tickets.

| Document | Role after this plan |
| --- | --- |
| `context/ui-context.md` | The design authority. Tokens, type, components, states, motion. |
| `context/frontend-workflow.md` | How the popup is built and reviewed. Replaces the shadcn/TS/Storybook doc. |
| `docs/design-brief.md` | Why it looks like this: references, material rules, non-negotiables. |
| `context/progress-tracker.md` | Live state, deferred work, open questions. |
| This file | The plan of record and the ticket map. |

---

## 0. What changes, in one paragraph

The popup stops being a dark two-view app (`save` / `list`, grid or list, blue accent, shadcn
aspirations) and becomes a single scrolling sheet of cream paper: header, save card, always-on
status line, filter bar, rich typographic rows. Grid view is deleted. The list is filtered
locally over the ≤100 bookmarks already returned by the API. Saving never navigates; the card
stays put and an 18px status line reports the save and the AI classification as it happens. The
visual system is hand-built on six primitives and Tailwind tokens, with two self-hosted type
families and no component library. Review happens through a fixture harness that mounts every
state at 400px and screenshots it, not through Storybook.

## 1. Phase 0 — context docs (done in this change)

| File | Action | Outcome |
| --- | --- | --- |
| `context/ui-context.md` | rewritten | 14 sections: theme, colour, type, spacing, radii, layout, components, states, keyboard, motion, icons, voice, do/don't, open questions |
| `context/frontend-workflow.md` | rewritten | lean stack, real file layout, build wiring, message bridge contract, state model, styling rules, review loop, deferred list |
| `docs/design-brief.md` | new | references and what is borrowed from each, material rules, rejected directions |
| `context/progress-tracker.md` | updated | frontend phase, ticket work, deferred server search + async worker, new open questions |
| `docs/plans/popup-redesign-v1.md` | new | this plan |

`context/project-overview.md`, `context/architecture.md`, `context/code-standards.md` and
`context/ai-workflow-rules.md` are **not** changed: scope, backend boundaries, and API
conventions are untouched. `code-standards.md` still says frontend styling is TBD; that section
now points at `ui-context.md` instead of implying nothing exists (one-line edit, no rule
changes).

## 2. The design, condensed

Full detail is in `ui-context.md`; this is the shape a ticket author needs.

- **Canvas**: 400×600, fixed. Single scrolling surface. Sticky 44px header and filter bar.
- **Colour**: paper `#FBF8F1`, raised `#F5EFE4`, hairline `#E7DFD1`, ink `#1C1A17`,
  ink-soft `#5F574B`, ink-mute `#8C8375`, marker `#E8B84B`, clay `#B4462E`, plus one derived
  `ink-quiet #6F675A` to pass AA at 11.5px. Light only. No blue anywhere.
- **Type**: Newsreader (titles, wordmark, empty states) + Inter (everything operable),
  self-hosted woff2, 10.5px floor.
- **Structure**: hairlines, not cards. Save card is the only `raised` surface. One shadow
  exists, on the keys popover and the overflow menu.
- **Rows**: serif title (1 line), host · relative time · category name (no colour dot), one
  clamped AI summary line. No tags. Actions on hover/focus. Click opens in a new tab.
- **Save card**: editable serif title, host, category select, collapsed `+ tags`, marker Save
  button, then an always-reserved 18px status line.
- **Status line**: `Saving…` → `Saved · Reading the page…` (pulsing marker dot) →
  `Saved · Filed under Design`. Duplicate shows `Already in your archive · Design` and flashes
  the existing row. Classification failure is stated plainly, in clay.
- **States**: loading skeleton (no shimmer), signed-out panel with inline sign-in, empty,
  list, filtered-empty, session expired, offline, unsavable page. All mounted in the harness.
- **Keyboard**: `⌘↵` save, `/` filter, `↑↓` select, `↵` open, `Esc` unwind. Discovery is the
  button hint, the `/` placeholder glyph, and a `?` popover in the header.
- **Motion**: CSS only, ≤180ms, ≤4px, disabled by `prefers-reduced-motion`.
- **Identity**: a geometric ink mark with a marker band, exported 16/32/48/128, wired into
  `manifest.icons` and `action.default_icon` (the manifest currently declares no icons at all).

## 3. Decisions locked in the interview

| Area | Decision |
| --- | --- |
| Theme | Calm warm archive; cream paper + ink; highlighter accent; light only |
| References | Readwise Reader (primary feel), Raindrop (mechanics only, palette rejected), Bear (type craft), Are.na parked for a possible later block-grid |
| Type | Newsreader + Inter, OFL, self-hosted woff2 in the extension; no Google Fonts |
| Structure | One scrolling surface; save card on top, filter + list beneath; no view switching |
| Rows | Rich: serif title, host · time, category name (no dot), one clamp of AI summary; no tags |
| Views | Grid dropped entirely; persisted `settings.defaultView` ignored, not migrated |
| Category colour | Not rendered. Category names are plain `ink` text in rows and chips; `category.color` is ignored |
| Canvas | 400×600 |
| Filtering | Local over the ≤100 loaded bookmarks; server search deferred (see §6) |
| Stack | React 18 + Vite 5 + Tailwind 3 + tokens + six primitives + CSS transitions; `lucide-react` is the only new dependency |
| Backend | Frozen: no new endpoints, no pagination, no new persisted settings |
| Saving | Card stays; immediate inline status; duplicate is a 409 rendered as a statement, not an error |
| AI status | Always visible while pending, with the classification outcome stated when it lands |
| Delete | Inline two-step confirmation inside the row; no undo, no `confirm()` |
| Errors | Inline under the card for save errors; full-panel offline and session-expired states with retry |
| Keyboard | The five keys above, minimal by design |
| Signed out | In-popup sign-in panel with 32px mark and orientation line, no redirect, no marketing |
| Zoom | Fixed 400×600 canvas clips at high zoom; accepted as a platform limit |
| Unsavable pages | Save disabled with one sentence of explanation; list still usable |
| Shortcut discovery | In-place hints (`⌘↵` on the button, `/` in the field) plus a `?` header popover |
| Docs | `ui-context.md` and `frontend-workflow.md` rewritten first, then tickets |
| Identity | Hand-drawn geometric mark + extension icons; sign-out behind a small overflow menu; no email in the header |

## 4. Build sequence

Ten tracer bullets. Each is demoable end to end, each fits one session, and each adds its states
to the harness so review stays honest. Blockers are real gates, not ordering preferences.

| # | Ticket | Blocked by | What it delivers |
| --- | --- | --- | --- |
| 1 | Paper shell | — | Tokens, fonts, 400×600 frame, header, state router, dark theme and grid CSS removed, obsolete auth prototypes deleted. Popup opens on cream paper with the correct top-level state. |
| 2 | Fixture harness + screenshots | 1 | `dev/` Vite root mounting every state at 400px with mock data; `npm run shots` writes PNGs using the installed Chrome. The review surface for everything after it. |
| 3 | Sign-in and session | 2 | Signed-out panel with inline form, login through the background worker, inline error copy, sign-out in the overflow menu, session-expired and offline panels with retry. |
| 4 | Save card | 3 | Prefilled editable title, host, category select, revealed tags field, save with `⌘↵`, duplicate 409 handled, unsavable pages disabled, inline save errors, new row prepended. |
| 5 | Classification status | 4 | The status line's full copy set, pending pulse, 2s/5s/10s refetch, classified and failed outcomes, pending dot available to rows. |
| 6 | Bookmark rows and list | 4 | Rich rows, hairlines, open in new tab, relative time, category name with no dot, pending status dot, outlined loading skeleton and empty state. |
| 7 | Filter | 6 | `/` focus, local search over title/summary/tags/host, category chip row, filtered-empty state, clear. |
| 8 | Delete | 6 | Inline confirm strip, `DELETE_BOOKMARK`, optimistic removal with rollback on failure, no layout jump. |
| 9 | Keyboard and `?` | 7, 8 | Row selection, `↑↓`, `↵`, `Esc` unwinding, focus rings, the `?` keys popover, and the two in-place shortcut hints. |
| 10 | Identity | 1 | Mark at 16/32/48/128, manifest `icons` and `action.default_icon`, favicon fallback, one load-unpacked smoke pass. |

**Published 2026-12-03**: all ten as GitHub issues **#1–#10**, each labelled `ready-for-agent`, with native blocking edges. The `#` column above matches the issue number, so ticket 4 is issue #4. Only #1 is startable; #9 is the only ticket with two blockers (#7 and #8).

Notes that must survive into tickets:

- Ticket 1 deletes `extension/popup/prototype-auth.html` and `prototype-auth-v2.html`; they
  describe a dark UI that no longer exists.
- Ticket 3 owns the session model; nothing later invents its own auth handling.
- Ticket 6 reads the populated `category` object (`name` only; `color` is ignored). The
  current `App.jsx` reads `categoryId`, which does not exist on the document — verify the
  populated shape before rendering the name, and let the row degrade to `ink-quiet` rather
  than crash if it is absent.
- Ticket 4 does not add the `⌘↵` hint and ticket 7 does not add the `/` glyph; both land in
  ticket 9 so shortcut affordances are designed in one place.
- Ticket 10 owns the manifest icons. The only other sanctioned manifest edit is the ticket-#1
  review fix that narrowed `web_accessible_resources` from the whole `popup/dist/` to the two
  bundled woff2 fonts, so no page can iframe the popup as an extension context. Further
  manifest changes need a ticket.

## 5. Verification

Per ticket, all three:

1. `npm run build` in `extension/popup` succeeds; `dist/index.html` references assets
   relatively.
2. `npm run shots` renders the ticket's states and the PNGs are inspected at 400px (and 2×).
3. For anything touching `chrome.runtime`, storage, or the manifest: one load-unpacked pass in
   Chrome.

No automated test suite this sprint. The harness and the screenshots are the regression
surface; `lib/` and `hooks/` are the first candidates for Vitest in Sprint 2. Nothing is claimed
as tested that was only compiled.

## 6. Deferred, with owners

| Item | Why not now | When |
| --- | --- | --- |
| Server-side search wiring | The API endpoint is full-text and capped at 50, relevance-sorted — it would reorder the list and drop rows, which fights "newest first". Local filter covers the ≤100 rows we already hold. | Sprint 2, with ranking and pagination |
| Asynchronous classification queue + worker | Current flow is `pending` → worker; the popup polls. A queue would cut classification from seconds to milliseconds and remove polling. | Sprint 2 |
| `POST /auth/refresh`, `POST /auth/logout` | The background worker already calls both; the API implements neither. Session expiry is currently surfaced, not repaired. | Sprint 2, backend |
| Pagination beyond 100/50 | Caps are intentional for the MVP. | After search work |
| `settings.defaultView` removal | Persisted, now ignored. Removing it is a backend change. | Sprint 2 |
| Grid/block view (Are.na-style) | Explicitly dropped for this design. | Revisit only if requested |
| Vitest, Playwright, Storybook, TypeScript, state library | The harness covers review; six primitives do not justify the tooling. | When `lib/` grows or a real regression escapes |

## 7. Risks

- **Fonts bloat the bundle.** Two families, four files, latin only. If the build exceeds a few
  hundred KB, subset harder before dropping the serif — the serif carries the design.
- **Popup height.** 400×600 is the Chrome maximum; the layout must scroll, never overflow the
  frame. The harness shoots at exactly 400×600 to catch this.
- **Service worker cold starts.** Every action awaits a message; the popup must render a state
  immediately and never assume a warm worker.
- **API shape drift.** `category` is populated today; `categoryId` is read in the current code.
  Ticket 6 verifies the real payload before rendering.
- **Contrast.** `ink-mute` is below AA at metadata sizes; that is why `ink-quiet` exists. Do not
  collapse them.

## 8. Open questions

- Where does a new user register? Decided 2026-12-19: the popup is sign-in only this sprint;
  there is no registration surface in the extension and the web dashboard is out of scope.
- Should the popup remember the last chosen category? No persisted setting exists for it, and
  the backend is frozen this sprint, so it does not.
- Category chips scroll in API order; is user-defined ordering wanted later?

## 9. Definition of done

- Every state in `ui-context.md` §8 exists, is mounted in the harness, and has been looked at.
- No dark-theme token, blue accent, grid view, `confirm()`, `alert()`, or Google Fonts request
  remains in `extension/popup`.
- `npm run build` output is loadable unpacked and saves, lists, filters, opens and deletes
  against the local API.
- Keyboard set works and is discoverable exactly as specified (two hints, one `?`).
- `context/progress-tracker.md` reflects every landed ticket, and the deferred table above
  matches it.

## 10. Publishing

Done. Ten issues were published to `OACodes/coderesmark` in dependency order, each labelled
`ready-for-agent`, with native blocking edges set through `gh issue edit --add-blocked-by`
(verified: #1 has 0 open blockers; #2–#8 and #10 have 1; #9 has 2). Each body also repeats its
blockers as a `Blocked by` line, so the graph survives a viewer without dependencies enabled.

The frontier is **#1** → #2 → #3 → #4 → (#5, #6) → (#7, #8) → #9, with #10 unblocked from #1
onward.
