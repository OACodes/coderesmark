---
name: CodeResMark Popup
description: Calm warm archive — a 400x600 Chrome popup for saving and finding coding resources.
colors:
  paper: "#FBF8F1"
  raised: "#F5EFE4"
  rule: "#E7DFD1"
  ink: "#1C1A17"
  ink-soft: "#5F574B"
  ink-mute: "#8C8375"
  ink-quiet: "#6F675A"
  marker: "#E8B84B"
  marker-wash: "#F5EAD3"
  clay: "#B4462E"
typography:
  wordmark:
    fontFamily: "Newsreader, Georgia, serif"
    fontSize: "15px"
    fontWeight: 600
    lineHeight: "18px"
  card-title:
    fontFamily: "Newsreader, Georgia, serif"
    fontSize: "17px"
    fontWeight: 500
    lineHeight: "23px"
  title:
    fontFamily: "Newsreader, Georgia, serif"
    fontSize: "15px"
    fontWeight: 500
    lineHeight: "19px"
  row:
    fontFamily: "Newsreader, Georgia, serif"
    fontSize: "14.5px"
    fontWeight: 500
    lineHeight: "19px"
  body:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "13px"
    fontWeight: 400
    lineHeight: "18px"
  meta:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "11.5px"
    fontWeight: 400
    lineHeight: "16px"
  summary:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "11.5px"
    fontWeight: 400
    lineHeight: "15px"
  micro:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "10.5px"
    fontWeight: 500
    lineHeight: "14px"
    letterSpacing: "0.08em"
rounded:
  control: "3px"
  panel: "6px"
  dot: "999px"
spacing:
  space-1: "4px"
  space-2: "8px"
  space-3: "12px"
  space-4: "16px"
  space-5: "20px"
  space-6: "24px"
components:
  button-primary:
    backgroundColor: "{colors.marker}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "0 12px"
    height: "32px"
  button-quiet:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "0 12px"
    height: "32px"
  button-danger:
    backgroundColor: "transparent"
    textColor: "{colors.clay}"
    rounded: "{rounded.control}"
    padding: "0 12px"
    height: "32px"
  icon-button:
    backgroundColor: "transparent"
    textColor: "{colors.ink-mute}"
    rounded: "{rounded.control}"
    size: "28px"
  field:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "0 8px"
    height: "32px"
  save-card:
    backgroundColor: "{colors.raised}"
    textColor: "{colors.ink}"
    rounded: "{rounded.panel}"
    padding: "12px"
  popover:
    backgroundColor: "{colors.raised}"
    textColor: "{colors.ink}"
    rounded: "{rounded.panel}"
    padding: "4px"
---

# Design System: CodeResMark Popup

## Overview

**Creative North Star: "Calm warm archive"**

The popup is a sheet of cream paper with ink on it. It is a reading surface, not a dashboard. Structure comes from hairlines and type, not from boxes, shadows, or colour decoration. One highlighter yellow is the only saturated element, and it appears only as the Save button fill, the saved tick, the pending status dot, and the mark's band.

The system is light-only and fixed at 400x600. A save card sits at the top of a single scrolling surface, with the archive below it. Newsreader carries what the user reads (titles and empty-state sentences); Inter carries what the user operates (labels, buttons, fields, metadata). Errors are clay and only clay; success is a marker fill or a marker status dot, never green. Category names are plain ink text with no colour dots.

**Key Characteristics:**
- Cream paper, ink, and one highlighter yellow; no blue, ever.
- Hairlines and type for structure; no shadows except the popover and menu.
- Serif for reading, sans for operating.
- Absolute spacing on a 4px base; no fluid layout.
- Short, calm motion; no bounce, shimmer, or spring.

## Colors

The palette is warm, low-chroma paper and ink, with one saturated fill and one destructive accent.

### Primary
- **Highlighter** (`#E8B84B`): the Save button fill, the saved tick, the pending status dot, and the mark's band. Full strength is used only behind ink text (9.4:1); it is never body text or an icon colour.
- **Highlighter Wash** (`#F5EAD3`): selection, the keyboard-selected row, and the duplicate flash. Everything that wants yellow without a marker fill uses this wash.

### Secondary
- **Clay** (`#B4462E`): errors only. Used for inline error text, destructive action text, and the failed-classification status dot.

### Neutral
- **Paper** (`#FBF8F1`): the page and the popup background.
- **Raised** (`#F5EFE4`): the save card, popovers, and quiet hover fills.
- **Rule** (`#E7DFD1`): hairlines and dividers.
- **Ink** (`#1C1A17`): primary text, the focus ring, and text on marker fills.
- **Ink Soft** (`#5F574B`): secondary text, hosts, status lines, and summaries.
- **Ink Quiet** (`#6F675A`): readable metadata and placeholder text that must pass AA. This token exists because ink-mute fails AA on paper.
- **Ink Mute** (`#8C8375`): disabled glyphs only.

### Named Rules
**The One Accent Rule.** Marker is the only saturated colour. It is used as a fill behind ink text, never as body text, never as an icon colour, and never as the only cue for a state.

**The Error Is Clay Rule.** Clay appears only for errors. Success is never green. A saved bookmark uses marker; a classified one is stated by the status line and its marker dot. Category names are plain ink text with no colour dot.

**The Two Inks Rule.** Ink-quiet is for readable metadata and placeholders; ink-mute is for disabled glyphs only. Do not merge them; their contrast on paper is 5.26:1 and 3.52:1.

## Typography

**Display Font:** Newsreader (with Georgia, serif)
**Body Font:** Inter (with system-ui, sans-serif)
**Label/Mono Font:** Inter

**Character:** Newsreader is the reading voice: a warm book serif for the wordmark, card title, row titles, and empty-state sentences. Inter is the operating voice: quiet, dense, and legible at 11.5px and 13px. The two families are self-hosted latin subsets; the popup makes no network request for fonts.

### Hierarchy
- **Wordmark** (600, 15/18): the CodeResMark name in the 44px header.
- **Card Title** (500, 17/23): the save card title, one step above every other serif level so the primary action leads.
- **Title / Section Headline** (500, 15/19): empty-state sentences and section headings.
- **Row Title** (500, 14.5/19): one line, truncated with an ellipsis, in a bookmark row.
- **Body** (400-500, 13/18): buttons, fields, labels, and orientation sentences.
- **Meta** (400, 11.5/16): host, time, and category. Tabular numbers where values change in place.
- **Summary** (400, 11.5/15): one-line AI summary in a row.
- **Micro** (500, 10.5/14, 0.08em tracking, uppercase): shortcut hints and the single micro label allowed per screen.

### Named Rules
**The Serif Reads, Sans Operates Rule.** Serif is for things the user reads (titles, headlines, empty-state sentences). Sans is for things the user operates (labels, buttons, fields, metadata). Never set a button in serif.

**The No Skip Rule.** Never set text below 10.5px. Do not use more than two sizes on one row. Use sentence case everywhere except the micro label style, used at most once per screen.

## Layout

The popup is a fixed 400x600 canvas. The header is 44px and stays fixed. Below it is one scrolling surface: save card, reserved 18px status line, 32px filter field, 30px category chip row, then bookmark rows of at least 64px separated by hairlines. The save card never leaves the screen.

Spacing uses a 4px base unit: 4px icon-to-text, 8px inside chips and row gaps, 12px card padding and row horizontal padding, 16px section gutters, 20px between save card and filter bar, 24px empty-state block padding. Empty and filtered-empty blocks that follow the card are anchored under it with a 56px top margin inside a 280px measure; session-expired and offline have no card and stay centred in the panel.

The header and filter bar are sticky. The chip row scrolls horizontally with the scrollbar hidden and never wraps. There is no pagination and no "load more". The fixed 400x600 canvas is a platform constraint: at high browser zoom the popup clips instead of reflowing, and that is accepted.

## Elevation & Depth

The system is flat. Structure comes from `raised` panels and 1px `rule` hairlines, not from drop shadows. The save card is a raised panel with a hairline, not a floating card.

### Shadow Vocabulary
- **Popover** (`0 8px 24px -12px rgba(28, 26, 23, 0.28), 0 0 0 1px #E7DFD1`): the `?` keyboard panel and the overflow menu only. Nothing else is elevated.

### Named Rules
**The One Shadow Rule.** Only the `?` popover and the overflow menu may cast a shadow. Rows and cards never do.

## Shapes

Controls (buttons, inputs, chips) use a 3px radius. Panels (save card, popover) use a 6px radius. Dots and pills use a full 999px radius. Bookmark rows have 0 radius and a 1px rule on the bottom edge only.

The mark is an ink rectangle with a folded top-right corner and a marker band across its lower third. Icons are lucide-react at 14px, 1.5 stroke width, ink-mute at rest and ink on hover; they are never filled and never coloured.

## Components

### Buttons
- **Shape:** 32px tall, 3px radius, 13px Inter at 500 weight, 12px horizontal padding.
- **Primary:** ink text on a marker fill. Hover uses a slight brightness step. This is the only marker-filled control on screen.
- **Quiet:** ink text with no fill; hover reveals a raised fill.
- **Danger:** clay text with no fill; used for destructive actions.
- **Disabled:** cursor not allowed and 40% opacity, used only when the action is truly unavailable.

### Icon Buttons
- **Shape:** 28x28, 3px radius, 14px icon.
- **Default:** ink-mute icon on transparent; hover moves the icon to ink. Focus uses the global 2px ink ring.

### Fields
- **Style:** 32px tall, 3px radius, 1px rule border, paper fill inside the raised card, 13px Inter, ink text.
- **Placeholder:** ink-quiet; ink-mute is reserved for disabled glyphs. Placeholders never carry the only description of the field.
- **Focus:** 2px ink ring at 2px offset, never removed.

### Save Card
- **Corner Style:** 6px radius.
- **Background:** raised.
- **Border:** 1px rule hairline.
- **Internal Padding:** 12px.
- **Content:** editable serif title at 17/23, host and category metadata, one category select, optional tags, and one marker Save button. Unsavable pages keep the card and replace the control row with "This page can't be saved."; no disabled Save or live category control is shown.

### Popover
- **Style:** raised panel, 6px radius, 1px rule, 4px padding, popover shadow.
- **Behavior:** opens below the trigger, dismisses on Escape and outside click, and uses an ink focus ring. The overflow menu is a `role="menu"` and the keyboard panel is a dialog.

### Bookmark Row
- **Shape:** 0 radius, bottom 1px rule, minimum 64px, 16px horizontal padding.
- **Title:** Newsreader 14.5/19, one line, ellipsis.
- **Metadata:** 11.5/16 ink-quiet with host, relative time, and category name in ink; no category colour dot.
- **Summary:** 11.5/15 ink-soft, one line.
- **States:** hover and focus reveal actions; keyboard selection uses a marker-wash background and a 2px ink bar on the left edge. The row is one click target; action buttons stop propagation.

### Loading Skeleton
- **Style:** three static 64px rows outlined in 1px rule on paper, with no filled blocks, no shimmer, and no spinner.
- **Accessibility:** the blocks are hidden from assistive technology and a live region announces "Loading your archive…".

### Error Panel
- **Style:** full-panel state for session-expired and offline, with a 7px clay dot above the serif headline.
- **Actions:** one marker button ("Sign in again" or "Retry"); offline adds ink-quiet "Check your connection.".

## Do's and Don'ts

### Do:
- **Do** use hairlines and type for structure.
- **Do** keep one saturated colour on one control.
- **Do** keep category names as ink text, with no colour dots in rows or chips.
- **Do** let the list scroll under a sticky filter bar.
- **Do** reserve the 18px status line under the card so the layout never jumps.
- **Do** clamp every row title and summary to one line.
- **Do** animate in 180ms or less and move no more than 4px; honour `prefers-reduced-motion`.
- **Do** use an inline second step for delete instead of a browser dialog.

### Don't:
- **Don't** add borders, cards, or shadows to separate content.
- **Don't** introduce a second accent "just for links" or anything blue.
- **Don't** paginate or add "load more".
- **Don't** let rows grow with content.
- **Don't** use spring, bounce, parallax, or skeleton shimmer.
- **Don't** use `confirm()`, `alert()`, or undo snackbars.
- **Don't** use exclamation marks, "Oops!", emoji, or marketing verbs in UI copy.
