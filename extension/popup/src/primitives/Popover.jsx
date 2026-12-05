import { useEffect, useRef } from 'react';

/**
 * Anchored panel. The caller owns the `relative` wrapper and the open state.
 * Dismisses on Escape and on pointer-down outside. One of the only two
 * elevated surfaces in the UI (ui-context §5).
 */
export default function Popover({ open, onClose, align = 'end', className = '', children }) {
  const panelRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;

    const onPointerDown = (event) => {
      if (panelRef.current && !panelRef.current.contains(event.target)) onClose();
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
      role="dialog"
      className={`absolute top-[calc(100%+6px)] z-20 min-w-[168px] animate-popover rounded-panel border border-rule bg-raised p-1 shadow-popover ${
        align === 'end' ? 'right-0' : 'left-0'
      } ${className}`}
    >
      {children}
    </div>
  );
}
