# Design Brief — CodeResMark popup

The permanent design authority is `context/ui-context.md`. This brief records *why* it looks
the way it does, so future decisions can be checked against intent rather than taste.

- **What and who**: a 400×600 Chrome popup for one developer saving the page in front of them
  and finding something saved months ago by what it was *for*. It is used in bursts of five
  seconds, often while reading. It should feel like a well-kept notebook, not a dashboard.
- **Thesis**: a sheet of cream paper with ink on it, one highlighter, and nothing else. Warm,
  quiet, editorial; dense but unhurried. Structure from hairlines and typographic hierarchy,
  never from boxes, borders-around-borders, or shadows.
- **References, and exactly what is borrowed**:
  *Readwise Reader* — the warm paper/ink/highlighter palette and the sense that saved material
  is worth reading. *Raindrop.io* — mechanics only: save on top, filter directly beneath, one
  scrolling list, actions on hover. Its cool palette and blue brand are explicitly rejected.
  *Bear* — the craft: serif titles against sans metadata, generous line rhythm, restraint with
  rules. *Are.na* is parked as an optional later reference for a possible block-grid view; it
  is not part of this sprint.
- **Material rules**: light only. Paper `#FBF8F1`, raised `#F5EFE4`, hairline `#E7DFD1`, ink
  `#1C1A17`, highlighter `#E8B84B`, clay `#B4462E` for destructive only. One shadow exists,
  on popovers. No thumbnails, no cover art, no gradients, no glass, no coloured badges.
  Category colours are not rendered: category names appear as ink text only, with no dots in rows or chips.
- **Type**: Newsreader for what is read, Inter for what is operated, self-hosted woff2 so the
  popup makes no network request and renders identically offline. Sizes are absolute, tuned to
  400px, with a 10.5px floor.
- **Density and motion**: 64px rows, one-line titles, one-line summaries, five keys, six
  primitives. Motion is CSS only, ≤180ms, ≤4px, and disappears under
  `prefers-reduced-motion`.
- **Deliberately rejected**: dark mode, grid view, tag pills in rows, toasts, modals,
  `confirm()` dialogs, spinners, skeleton shimmer, onboarding tours, a footer cheat-sheet.
  Shortcut discovery is two in-place hints plus one `?` popover.
- **Note on process skills**: `design-taste-frontend` targets full-page marketing sites
  (1440×900, one section per screen, photography, section rhythm). Only its app-UI-relevant
  rules apply here — one type system, equal edges, real product UI, quiet micro-interactions,
  no decorative gradients. Its landing-page structure does not apply to a 400px popup.
- **Success test**: screenshot every state at 400px, put them side by side, and they should
  read as pages from one book — and a stranger should be able to save the current tab without
  reading a single instruction.
