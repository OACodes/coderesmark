/**
 * Loading state (ui-context §8): three static rows outlined in `rule` on
 * `paper`, no filled blocks, no shimmer, no spinner. The blocks are hidden
 * from assistive technology; a live region announces that the archive is
 * loading.
 */
export default function SkeletonRows() {
  return (
    <>
      <p role="status" className="sr-only">
        Loading your archive…
      </p>
      <div className="px-4 py-5" aria-hidden="true">
        {[0, 1, 2].map((row) => (
          <div key={row} className="mb-3 h-16 rounded-panel border border-rule bg-paper" />
        ))}
      </div>
    </>
  );
}
