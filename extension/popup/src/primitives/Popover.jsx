import { useEffect, useRef } from 'react';

/**
 * Anchored panel. The caller owns the `relative` wrapper and the open state.
 * Dismisses on Escape and on pointer-down outside. One of the only two
 * elevated surfaces in the UI (ui-context §5).
 */
export default function Popover({
  open,
  onClose,
  align = 'end',
  role = 'dialog',
  label,
  className = '',
  children,
}) {
  const panelRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;

    const onPointerDown = (event) => {
      const panel = panelRef.current;
      if (!panel) return;
      // The caller's `relative` wrapper holds the trigger. Pressing the trigger
      // must reach its own click handler (which toggles), not dismiss here first
      // and be reopened by that click.
      const anchor = panel.parentElement;
      if (!panel.contains(event.target) && !anchor?.contains(event.target)) onClose();
    };
    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };

    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      ref={panelRef}
      role={role}
      aria-label={label}
      className={`absolute top-[calc(100%+6px)] z-20 min-w-[168px] animate-popover rounded-panel border border-rule bg-raised p-1 shadow-popover ${
        align === 'end' ? 'right-0' : 'left-0'
      } ${className}`}
    >
      {children}
    </div>
  );
}
