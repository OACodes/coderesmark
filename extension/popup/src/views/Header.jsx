import { useState } from 'react';
import { MoreHorizontal } from 'lucide-react';
import Button from '../primitives/Button';
import IconButton from '../primitives/IconButton';
import Mark from '../primitives/Mark';
import Popover from '../primitives/Popover';

const KEYS = [
  { keys: ['⌘', '↵'], label: 'Save the current tab' },
  { keys: ['/'], label: 'Filter your archive' },
  { keys: ['↑', '↓'], label: 'Move the selected row' },
  { keys: ['↵'], label: 'Open the selected row' },
  { keys: ['Esc'], label: 'Clear filter, then close' },
];

export default function Header({ signedIn, onSignOut }) {
  const [open, setOpen] = useState(null); // 'keys' | 'menu' | null

  const close = () => setOpen(null);

  return (
    <header className="flex h-11 shrink-0 items-center justify-between border-b border-rule bg-paper px-4">
      <div className="flex items-center gap-2">
        <Mark size={16} />
        <span className="font-serif text-wordmark text-ink">CodeResMark</span>
      </div>

      <div className="flex items-center gap-1">
        <div className="relative">
          <IconButton
            label="Keyboard shortcuts"
            aria-haspopup="dialog"
            aria-expanded={open === 'keys'}
            onClick={() => setOpen(open === 'keys' ? null : 'keys')}
          >
            <span aria-hidden="true" className="text-[14px] font-medium leading-none">
              ?
            </span>
          </IconButton>
          <Popover
            open={open === 'keys'}
            onClose={close}
            label="Keyboard shortcuts"
            className="w-[232px] p-2"
          >
            <p className="text-micro uppercase text-ink-mute">Keyboard</p>
            <dl className="mt-2 space-y-1.5">
              {KEYS.map(({ keys, label }) => (
                <div key={label} className="flex items-baseline justify-between gap-3">
                  <dt className="text-summary text-ink-soft">{label}</dt>
                  <dd className="flex shrink-0 items-center gap-0.5">
                    {keys.map((key) => (
                      <kbd
                        key={key}
                        className="rounded-control border border-rule bg-paper px-1 text-[10.5px] leading-4 text-ink-quiet"
                      >
                        {key}
                      </kbd>
                    ))}
                  </dd>
                </div>
              ))}
            </dl>
          </Popover>
        </div>

        {signedIn && (
          <div className="relative">
            <IconButton
              label="More"
              aria-haspopup="menu"
              aria-expanded={open === 'menu'}
              onClick={() => setOpen(open === 'menu' ? null : 'menu')}
            >
              <MoreHorizontal size={14} strokeWidth={1.5} aria-hidden="true" />
            </IconButton>
            <Popover
              open={open === 'menu'}
              onClose={close}
              role="menu"
              label="More"
              className="w-[168px]"
            >
              <Button
                role="menuitem"
                variant="quiet"
                align="start"
                hoverFill="paper"
                className="w-full"
                onClick={() => {
                  close();
                  onSignOut();
                }}
              >
                Sign out
              </Button>
            </Popover>
          </div>
        )}
      </div>
    </header>
  );
}
