/**
 * The CodeResMark mark: an ink rectangle with a folded top-right corner and a
 * marker band across its lower third (ui-context §11). Drawn inline so the
 * header and the signed-out panel share one geometry; ticket 10 exports this
 * same figure to src/mark.svg and extension/icons/.
 */
export default function Mark({ size = 16, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <path
        d="M2.75 1.75h7.75l2.75 2.75v9.75H2.75z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M10.5 1.75v2.75h2.75"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path d="M4.5 9.25h7v3h-7z" fill="var(--marker)" />
    </svg>
  );
}
