/**
 * Loading state (ui-context §8): three static `raised` rows, no shimmer, no
 * spinner. Purely presentational, so it is hidden from assistive technology.
 */
export default function SkeletonRows() {
  return (
    <div className="px-4 py-5" aria-hidden="true">
      {[0, 1, 2].map((row) => (
        <div key={row} className="mb-3 h-16 rounded-panel bg-raised" />
      ))}
    </div>
  );
}
