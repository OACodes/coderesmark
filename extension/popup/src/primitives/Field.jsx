/**
 * Text input primitive (ui-context §7). 32px tall, paper fill, 1px rule
 * border, 3px radius. Callers ship a real <label>; a placeholder is never the
 * only description of a field.
 */
export default function Field({ type = 'text', className = '', ...props }) {
  return (
    <input
      type={type}
      className={`h-8 w-full rounded-control border border-rule bg-paper px-2.5 text-body text-ink placeholder:text-ink-quiet transition-colors duration-90 ease-out disabled:cursor-not-allowed disabled:opacity-40 ${className}`}
      {...props}
    />
  );
}
