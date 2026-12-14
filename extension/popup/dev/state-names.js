// The eight states from context/ui-context.md §8. Shared by the harness and
// the screenshot driver so a rename cannot silently drop a state from review.
export const STATE_NAMES = [
  'loading',
  'signed-out',
  'empty',
  'list',
  'filtered-empty',
  'session-expired',
  'offline',
  'unsavable',
];
