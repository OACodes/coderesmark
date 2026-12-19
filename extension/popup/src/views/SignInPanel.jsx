import Mark from '../primitives/Mark';

/**
 * The signed-out screen from ui-context §8, without its form. Ticket #3 adds
 * the email and password fields, submit, inline error and session handling.
 * The shell stays free of a disabled control so it does not look broken.
 */
export default function SignInPanel() {
  return (
    <div className="flex h-full flex-col items-center justify-center px-6 text-center">
      <Mark size={32} />
      <h1 className="mt-4 font-serif text-title text-ink">Sign in to your archive</h1>
      <p className="mt-1.5 max-w-[260px] text-body text-ink-soft">
        Sign in to sync the pages you save.
      </p>
    </div>
  );
}
