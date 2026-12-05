export default function IconButton({
  label,
  type = 'button',
  className = '',
  children,
  ...props
}) {
  return (
    <button
      type={type}
      aria-label={label}
      className={`inline-flex h-7 w-7 items-center justify-center rounded-control text-ink-mute transition-colors duration-90 ease-out hover:bg-raised hover:text-ink ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
