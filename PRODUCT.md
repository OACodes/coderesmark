# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Individual developers who save many coding resources (articles, libraries, tutorials, documentation) and need to find them later by the problem they solve, not only by keyword.

## Product Purpose

CodeResMark is a developer-focused bookmark manager. It saves a page from the browser and helps the user find it again. Success means a developer can save the current tab quickly, trust that the bookmark was kept, and find it later by intent.

## Positioning

The different mechanism is AI-assisted classification. When a bookmark is saved, the system extracts purpose, languages, difficulty, and a summary so the archive can be searched by what the resource is for, not just by its title or tags.

## Operating Context

The MVP surface is a Chrome MV3 extension popup. The popup is a fixed 400x600 light-only panel opened from the browser toolbar while the user is on a coding resource. It reaches the API through the background service worker's message bridge. The main jobs on open are: save the current page, or find a saved page. Keyboard shortcuts and local filtering support repeated use.

## Capabilities and Constraints

- Save the current tab: prefilled title, category, optional tags, and one primary Save action.
- List the 100 most recent bookmarks, filter locally over that list, open a bookmark in a new tab, and delete with an inline second step.
- AI classification runs after save; the popup polls while a bookmark is pending.
- Sign-in is email and password inside the popup. The popup is sign-in only this sprint; it has no registration path.
- No web dashboard, teams, sharing, social features, import/export, or real-time updates.
- No dark mode, no blue, and no second accent colour.
- No new background message types, endpoints, pagination, or persisted settings this sprint.

## Brand Commitments

- The name is CodeResMark.
- The voice is plain, quiet, second person, and direct. No exclamation marks, no "Oops!", no emoji in UI copy, and no marketing verbs.
- The visual direction is the "calm warm archive" recorded in `context/ui-context.md`: a sheet of cream paper with ink, hairlines and type for structure, and one highlighter yellow used only as a fill.

## Evidence on Hand

- `docs/design-brief.md` — design references and rejected directions.
- `docs/plans/popup-redesign-v1.md` — approved popup redesign plan and ticket split.
- `context/ui-context.md` — design authority for the popup.
- `context/frontend-workflow.md` — build, review, and state model.
- `extension/popup/dev/shots/` — review screenshots for the eight popup states.

There are no real customer testimonials, benchmarks, press, or production usage data.

## Product Principles

1. **Save first, then find.** The popup must answer "save this" or "find that" without extra navigation.
2. **Classification serves recall.** Metadata exists to help the user find a resource by intent later.
3. **Quiet, trustworthy feedback.** Every state says what happened and what to do next, in plain language.
4. **One surface, one path.** The popup is a single scrolling surface with no view switching.
5. **Respect the archive.** Nothing is lost silently; destructive actions need an inline second step.

## Accessibility & Inclusion

The popup targets WCAG AA contrast for readable text, always-visible ink focus rings, keyboard operation for its five core shortcuts, status announcements for async states, and reduced-motion support.
