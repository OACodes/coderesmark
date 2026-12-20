# UI Context

> **Authority**: this file is the single source of truth for every visual decision in the
> CodeResMark popup. It is derived from the project's personal design kit (see
> `docs/design-brief.md`) and was rewritten after the redesign interview recorded in
> `docs/plans/popup-redesign-v1.md`. If code disagrees with this file, the code is wrong.
>
> **Scope**: the Chrome MV3 popup only (`extension/popup/`). There is no web dashboard in the
> MVP, no dark mode, and no second surface to keep in sync.

---

## 1. Theme

**Calm warm archive. Light only.**

The popup is a sheet of cream paper with ink on it. There are no cards floating on a
background, no shadows doing the work of separation, no colour used for decoration. Structure
comes from hairlines and from type, not from boxes. One highlighter yellow is the only
saturated element on screen and it appears only as the Save button fill, the saved tick,
the pending status dot, and the mark's band.

This is a reading surface, not a dashboard. If a screen could be a page in a well-set book, it
is right. If it looks like an admin panel, it is wrong.

**Non-negotiables**

- No dark theme, no `dark:` variants, no theme toggle.
- No thumbnails, cover images, or favicon mosaics.
- No card-in-card nesting, no drop shadows on rows.
- No blue. Ever. Not for links, not for focus, not for "info".

## 2. Colour

All colour lives in CSS custom properties on `:root` and is mirrored into
`tailwind.config.js` as semantic names. **Components use token names, never hex.**

| Role | Token | CSS var | Value |
| --- | --- | --- | --- |
| Page / paper | `paper` | `--paper` | `#FBF8F1` |
| Raised surface (save card, popover, hover) | `raised` | `--raised` | `#F5EFE4` |
| Hairline / divider | `rule` | `--rule` | `#E7DFD1` |
| Ink (primary text, Save button text) | `ink` | `--ink` | `#1C1A17` |
| Secondary text (labels, host, status) | `ink-soft` | `--ink-soft` | `#5F574B` |
| Muted text (disabled glyphs) | `ink-mute` | `--ink-mute` | `#8C8375` |
| Metadata text that must pass AA | `ink-quiet` | `--ink-quiet` | `#6F675A` |
| Highlighter | `marker` | `--marker` | `#E8B84B` |
| Highlighter wash (selection, flash) | `marker-wash` | `--marker-wash` | `#F5EAD3` |
| Destructive | `clay` | `--clay` | `#B4462E` |

**Derived token, deliberate**: `ink-quiet` exists because `#8C8375` on `#FBF8F1` is 3.5:1 and
fails AA at 11.5px. `ink-mute` is therefore restricted to disabled glyphs; placeholder text
and anything a user must read uses `ink-quiet`. Do not "simplify" the two into one.

**Usage rules**

- Success is not green. A saved bookmark is marked with `marker`; classification state is
  carried by the status line and its status dot. Error is `clay`, and only for errors.
- `marker` at full strength is used only as a **fill behind ink text** (Save button, 9.4:1) and
  as the saved tick. It is 1.7:1 against paper, so it is never body text, never an icon colour,
  and never the only cue in an indicator: focus rings and the keyboard selection bar are `ink`,
  and every status dot sits beside its text. Everything else that wants yellow uses
  `marker-wash`.
- Selection (`::selection`) is `marker-wash` with `ink` text.
- Scrollbars are 8px, `rule` thumb on `paper`, no track.

**Category colours are not rendered.** The API still sends `category.color` as free-form hex,
but the popup ignores it. Category names appear as plain `ink` text in rows and category
chips, with no colour dot. This removes the clay-coloured "Reading" dot and the
indistinguishable brown-grey dots found in the design review. The category name carries the
information.

## 3. Typography

Two families, self-hosted woff2 in `src/fonts/` (latin subset, `font-display: swap`). No Google
Fonts request: the popup must render identically offline and must not make a network call on
open.

| Role | Family | Token | Size / line | Weight |
| --- | --- | --- | --- | --- |
| Popup wordmark | Newsreader | `font-serif` | 15 / 18 | 600 |
| Card title | Newsreader | `font-serif` `text-card-title` | 17 / 23 | 500 |
| Section headline, empty-state sentence | Newsreader | `font-serif` `text-title` | 15 / 19 | 500 |
| Row title | Newsreader | `font-serif` `text-row` | 14.5 / 19 | 500 |
| Row summary | Inter | `font-sans` | 11.5 / 15 | 400 |
| Body, fields, buttons | Inter | `font-sans` | 13 / 18 | 400–500 |
| Metadata (host · time · category) | Inter | `font-sans` | 11.5 / 16 | 400 |
| Micro label / shortcut hint | Inter | `font-sans` | 10.5 / 14, `0.08em` tracking, uppercase | 500 |

Numbers in metadata and the wordmark use `font-variant-numeric: tabular-nums` where they change
in place (relative times, counts).

**Rules**

- Serif is for things you read (titles, headlines, empty-state sentences). Sans is for things
  you operate (labels, buttons, fields, metadata). Never set a button in serif.
- No font size below 10.5px anywhere.
- No more than two sizes on one row.
- Sentence case everywhere. No all-caps except the micro label style above, used at most once
  per screen.

## 4. Spacing, size, rhythm

4px base unit. The popup is a fixed 400×600 canvas, so spacing is absolute, never fluid.

| Token | px | Used for |
| --- | --- | --- |
| `space-1` | 4 | icon-to-text, dot-to-label |
| `space-2` | 8 | inside chips, row internal gaps |
| `space-3` | 12 | card padding, row horizontal padding |
| `space-4` | 16 | section gutters |
| `space-5` | 20 | between save card and filter bar |
| `space-6` | 24 | empty-state block padding |

Fixed dimensions: header 44px, save card content min 84px, status line 18px (always reserved),
filter input 32px, category chip row 30px, bookmark row min 64px.

**Zoom:** the fixed 400×600 canvas is a platform constraint. At high browser zoom the popup
clips instead of reflowing. This is accepted and documented; no fluid layout is added.

## 5. Radii, borders, elevation

| Context | Radius | Border |
| --- | --- | --- |
| Inputs, chips, buttons | 3px | 1px `rule`, `ink` at 8% on hover |
| Save card, popover, panels | 6px | 1px `rule` |
| Dots, avatars, pills | 999px | none |
| Rows | 0 | 1px `rule` bottom only |

**One shadow in the whole UI**, and only on the `?` popover and the overflow menu:
`0 8px 24px -12px rgba(28,26,23,0.28), 0 0 0 1px #E7DFD1`. Nothing else is elevated. The save
card is a `raised` panel with a hairline, not a floating card.

## 6. Layout

**400×600, single scrolling surface, no view switching.**

```
┌────────────────────────────────────────────┐
│ header 44   mark · CodeResMark      ?  ⋯   │  paper, hairline bottom
├────────────────────────────────────────────┤
│ save card        raised, radius 6, hairline│
│   title (serif, 2-line clamp)              │
│   host · "classifying"                     │
│   [category ▾]  + tags        [ Save  ⌘↵ ] │
│ status line 18px  (always present)         │
├────────────────────────────────────────────┤
│ filter 32   ⌕  Filter your archive      /  │
│ chips 30     All  · Platform  · Design …   │  horizontal scroll, no wrap
├────────────────────────────────────────────┤
│ rows        64 each, hairline separated    │
│   …                                        │
└────────────────────────────────────────────┘
```

- The header and filter bar are sticky; the list scrolls under them.
- The save card never leaves the screen. Saving does not navigate, jump, or switch views.
- Chips scroll horizontally with the scrollbar hidden; no wrapping to a second line, ever.
- No pagination, no "load more". The list is the 100 most recent bookmarks the API returns.

## 7. Components

Six primitives, hand-rolled in `src/primitives/`. Views compose them and never restyle raw
elements.

| Primitive | Variants | Notes |
| --- | --- | --- |
| `Button` | `primary` (ink text on `marker`), `quiet` (ink text, no fill), `danger` (`clay` text) | 32px tall, 3px radius, 500 weight, 13px |
| `IconButton` | `ghost` | 28×28, 14px lucide icon, `ink-mute` → `ink` on hover |
| `Field` | `text`, `search`, `tags` | 32px, `paper` fill inside card (which is `raised`), 1px `rule`, 3px radius; text field landed in #3 |
| `Select` | native `<select>` styled | custom chevron via background SVG, 32px |
| `Dot` | `status` | 7px; pulses only while `pending` |
| `Popover` | anchored, dismiss on `Esc` / outside click | used by the `?` keys panel and the overflow menu |

Views in `src/views/`: `Header`, `SignInPanel`, `SaveCard`, `StatusLine`, `FilterBar`,
`BookmarkRow`, `EmptyState`, `ErrorPanel`.

### Bookmark row (rich, no tags)

```
┌──────────────────────────────────────────────────┐
│ Building a compiler in Rust               ↗  ⌫   │  serif 14.5, 1 line, ellipsis
│ github.com · 2h ago · Systems                    │  11.5 ink-quiet, tabular time
│ A from-scratch tutorial covering lexing…          │  11.5 ink-soft, 1 line clamp
└──────────────────────────────────────────────────┘
```

- Actions are revealed on row hover and on `focus-within`; the keyboard-selected row shows
  them persistently.
- The row is one click target that opens the URL in a new tab. The two action buttons stop
  propagation.
- Selected row: `marker-wash` background plus a 2px `ink` bar on the left edge. The focus ring
  is never used for selection, and `marker` alone never carries it — it is too light against
  paper to read as a state.
- Text truncates; rows never grow to two-line titles.
- No tags in the collapsed row. Not now, not "just one".

### Save card

- The title is a borderless serif input prefilled from the content script; it is editable
  because page titles are often useless.
- Host and favicon sit under the title in the metadata style.
- Category `Select` defaults to the system "Uncategorized" option; options are the user's
  categories plus that one.
- `+ tags` is a quiet text button that reveals a comma-separated tags field. It is collapsed by
  default and never blocks saving. The API caps at 20 tags; the field shows a soft counter and
  does not reject input.
- Save is the only `marker`-filled control on screen. On success it becomes a quiet "Saved ✓"
  state; editing any field resets it.
- Unsavable pages (`chrome://`, `chrome-extension://`, `about:`, `edge://`, `file:`) render the
  card with the control row replaced by one `ink-soft` line: "This page can't be saved." No
  disabled Save button or live category control is shown.

### Status line

Always occupies 18px under the card, so nothing shifts when text appears or is replaced.

| Moment | Copy | Mark |
| --- | --- | --- |
| Idle | *(empty)* | — |
| Saving | `Saving…` | — |
| Saved, `status: pending` | `Saved · Reading the page…` | pulsing `marker` dot |
| Classified | `Saved · Filed under Design` | solid `marker` dot |
| Classification failed | `Saved · Filed under Uncategorized — couldn't classify` | `clay` dot |
| Duplicate (409) | `Already in your archive · Design` | `marker-wash` flash on the existing row |
| Save failed | error text in `clay` | — |

The pending line answers "did my save work?" — it appears immediately and stays until the
bookmark leaves `pending`. The popup refetches the list at 2s, 5s and 10s, stopping after ~30s;
pending rows carry a pulsing dot so the state is visible without the card.

## 8. States

Every state below is a first-class screen, mounted in the fixture harness.

| State | Treatment |
| --- | --- |
| Loading | Paper, header visible, 3 static skeleton rows outlined in `rule` on `paper` (no filled blocks, no shimmer), no spinner |
| Signed out | Centered panel: 32px mark, serif "Sign in to your archive", orientation line "Sign in to sync the pages you save.", email + password fields, `marker` "Sign in" button, inline `clay` error; sign-in happens inside the popup |
| Signed in, no bookmarks | Serif "Nothing saved yet." + `ink-soft` "Save this page to start your archive." Card sits above it |
| List | Rows as specified |
| Filtered to nothing | Serif `No matches for "x".` + quiet "Clear filter" |
| Session expired | Full-panel `ErrorPanel` with a 7px `clay` dot above the headline: "Your session ended." + "Sign in again" |
| Offline / API unreachable | Full-panel `ErrorPanel` with a 7px `clay` dot above the headline: "Can't reach CodeResMark." + "Retry" + `ink-quiet` "Check your connection." |
| Unsavable page | Save card with the control row replaced by the explanation; list still usable |

Empty and filtered-empty messages anchor under the card with a 56px top margin inside a 280px
measure. Session-expired and offline have no card, so they stay centred in the panel.

`ErrorPanel` replaces the list and filter area only. The header stays, so sign-out and the keys
panel remain reachable.

## 9. Keyboard

Five keys, no more this sprint.

| Keys | Action |
| --- | --- |
| `⌘↵` / `Ctrl+↵` | Save the current tab |
| `/` | Focus the filter field |
| `↑` `↓` | Move the selected row |
| `↵` | Open the selected row in a new tab |
| `Esc` | Clear filter → blur → close popover/menu, in that order |

Discoverability (approved option c — no footer, no toast, no first-run tutorial):

1. `⌘↵` is printed in the Save button's trailing edge in micro style at 60% opacity, appearing
   on card hover/focus.
2. A `/` glyph sits inside the filter placeholder, right-aligned in `ink-quiet`.
3. A 14px `?` `IconButton` in the header (left of the overflow menu) opens the `Popover`
   listing all five keys. `?` is ignored while a text field has focus so it never fights
   typing.

Focus is always visible: 2px `ink` ring at 2px offset, never removed. (`marker` is 1.7:1 on
paper and fails the 3:1 non-text contrast bar, so it cannot be the ring.) The selected row and
the focused row are different things and are styled differently.

## 10. Motion

CSS transitions only. No animation library.

| Change | Duration / curve |
| --- | --- |
| Hover, focus, colour | 90ms `ease-out` |
| Row insert (new save) | 180ms fade + 4px rise |
| Row delete | 140ms fade, then height collapse |
| Status line swap | 140ms crossfade |
| Duplicate flash | 600ms `marker-wash` → `paper` |
| Popover | 120ms fade + 2px rise |

`prefers-reduced-motion: reduce` sets every duration to 0ms and stops the pending pulse.
Nothing bounces, springs, or slides more than 4px.

## 11. Icons & mark

- `lucide-react` only, 14px, `stroke-width: 1.5`, `ink-mute` → `ink` on hover. Icons are never
  filled and never coloured.
- Icons used: `search`, `x`, `plus`, `trash-2`, `arrow-up-right`, `chevron-down`,
  `help-circle` (rendered as a bare `?` glyph), `more-horizontal`, `check`.
- The mark is a geometric ink-on-paper figure: a 1.5px ink rectangle with a folded top-right
  corner and a `marker` band across its lower third — a bookmark whose bottom edge is a
  highlighter stroke. Drawn once as `src/mark.svg`, exported to `extension/icons/` at
  16/32/48/128 for `manifest.icons` and `action.default_icon`.
- No favicon is ever shown larger than 14px, and a missing favicon renders the mark at 14px in
  `ink-mute`, never a generic globe.

## 12. Voice

Plain, quiet, second person, no exclamation marks, no "Oops!", no emoji in UI copy (category
icons come from the API and are not rendered in this design), no marketing verbs.

- Good: "Nothing saved yet." / "Already in your archive." / "Couldn't reach CodeResMark."
- Wrong: "Whoops! Something went wrong 😅" / "Unlock your knowledge!"

Errors say what happened and what to do next in one sentence. If there is nothing to do, say
only what happened.

## 13. Do / Don't

| Do | Don't |
| --- | --- |
| Use hairlines and type for structure | Add borders, cards, or shadows to separate content |
| Keep one saturated colour, on one control | Introduce a second accent "just for links" |
| Let the list scroll under a sticky filter | Paginate, or add a "load more" |
| Reserve the status line's 18px | Let the layout jump when a save returns |
| Clamp every title and summary to one line in rows | Let rows grow with content |
| Animate ≤ 180ms, ≤ 4px | Spring, bounce, parallax, skeleton shimmer |
| Delete with an inline second step | `confirm()` / `alert()` / undo snackbars |

## 14. Open questions

Tracked in `context/progress-tracker.md`; resolve there before building on them.

- Where does a new user register? **Decided 2026-12-19:** the popup is sign-in only this
  sprint; it shows no registration path. The API still has `POST /auth/register`, and the web
  dashboard is out of scope. Revisit in Sprint 2.
- Category colour dots: **Decided 2026-12-19:** category dots are dropped from rows and chips;
  category names are plain `ink` text and `category.color` is not rendered.
- Signed-out mark: **Decided 2026-12-19:** the mark is 32px, not 28px.
- Zoom clipping: **Decided 2026-12-19:** the fixed 400×600 canvas is accepted as a platform
  limit; high zoom may clip and is documented, not reflowed.
- `settings.defaultView` is still persisted by the API and now ignored. Remove it in a later
  sprint rather than migrating it.
- Category ordering in the chip row is API order; no user-defined ordering exists yet.
