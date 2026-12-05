const VARIANTS = {
  primary: 'bg-marker text-ink hover:brightness-[0.97]',
  quiet: 'bg-transparent text-ink',
  danger: 'bg-transparent text-clay',
};

// Fill on hover is a prop, not an appended class: Tailwind decides the cascade
// order of bg-* utilities, so `hover:bg-paper` in a className string does not
// reliably beat `hover:bg-raised`.
const HOVER_FILL = {
  raised: 'hover:bg-raised',
  paper: 'hover:bg-paper',
  none: '',
};

export default function Button({
  variant = 'quiet',
  align = 'center',
  hoverFill = 'raised',
  type = 'button',
  className = '',
  children,
  ...props
}) {
  const alignment = align === 'start' ? 'justify-start' : 'justify-center';
  const hover = variant === 'primary' ? '' : HOVER_FILL[hoverFill];

  return (
    <button
      type={type}
      className={`inline-flex h-8 items-center gap-2 rounded-control px-3 text-body font-medium transition-colors duration-90 ease-out disabled:cursor-not-allowed disabled:opacity-40 ${alignment} ${hover} ${VARIANTS[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
