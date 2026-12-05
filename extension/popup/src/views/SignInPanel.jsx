import Button from '../primitives/Button';
import Mark from '../primitives/Mark';

/**
 * The signed-out screen from ui-context §8, without its form: the email and
 * password fields, submit, inline error and session handling are ticket 3's.
 * The disabled button is the placeholder that ticket 3 replaces.
 */
export default function SignInPanel() {
  return (
    <div className="flex h-full flex-col items-center justify-center px-6 text-center">
      <Mark size={28} />
      <h1 className="mt-4 font-serif text-title text-ink">Sign in to your archive</h1>
      <Button variant="primary" className="mt-6 w-full max-w-[260px]" disabled>
        Sign in
      </Button>
    </div>
  );
}
