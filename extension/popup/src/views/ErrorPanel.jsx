import Button from '../primitives/Button';

const COPY = {
  'session-expired': {
    title: 'Your session ended.',
    body: null,
    action: 'Sign in again',
  },
  offline: {
    title: "Can't reach CodeResMark.",
    body: 'Check your connection.',
    action: 'Retry',
  },
};

/**
 * Full-panel state for session-expired and offline (ui-context §8). Replaces
 * the main area only; the header stays so the keys panel and sign-out remain
 * reachable.
 */
export default function ErrorPanel({ kind, onAction, pending = false }) {
  const copy = COPY[kind];
  if (!copy) return null;

  return (
    <div className="flex h-full items-center justify-center">
      <div className="mx-auto max-w-[280px] px-6 text-center">
        <span
          aria-hidden="true"
          className="mx-auto mb-2 block h-[7px] w-[7px] rounded-dot bg-clay"
        />
        <h1 className="font-serif text-title text-ink">{copy.title}</h1>
        {copy.body && <p className="mt-1.5 text-body text-ink-quiet">{copy.body}</p>}
        <Button variant="primary" className="mt-4" onClick={onAction} disabled={pending}>
          {copy.action}
        </Button>
      </div>
    </div>
  );
}
