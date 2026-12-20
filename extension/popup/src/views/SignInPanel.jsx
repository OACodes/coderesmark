import { useState } from 'react';
import Mark from '../primitives/Mark';
import Button from '../primitives/Button';
import Field from '../primitives/Field';

const noop = () => {};

/**
 * The signed-out screen from ui-context §8: 32px mark, heading, orientation
 * line, email and password fields, one marker button and an inline clay error.
 * Sign-in happens inside the popup; there is no registration path this sprint.
 */
export default function SignInPanel({ onSignIn = noop, signingIn = false, error = null }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const errorId = 'signin-error';

  const handleSubmit = (event) => {
    event.preventDefault();
    onSignIn(email, password);
  };

  return (
    <div className="flex h-full flex-col items-center justify-center px-6 text-center">
      <Mark size={32} />
      <h1 className="mt-4 font-serif text-title text-ink">Sign in to your archive</h1>
      <p className="mt-1.5 max-w-[260px] text-body text-ink-soft">
        Sign in to sync the pages you save.
      </p>

      <form onSubmit={handleSubmit} noValidate className="mt-5 w-[280px] text-left">
        <label htmlFor="signin-email" className="block text-meta text-ink-soft">
          Email
        </label>
        <Field
          id="signin-email"
          type="email"
          name="email"
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          className="mt-1"
        />

        <label htmlFor="signin-password" className="mt-3 block text-meta text-ink-soft">
          Password
        </label>
        <Field
          id="signin-password"
          type="password"
          name="password"
          autoComplete="current-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          className="mt-1"
        />

        {error && (
          <p id={errorId} role="alert" className="mt-3 text-meta text-clay">
            {error}
          </p>
        )}

        <Button type="submit" variant="primary" className="mt-4 w-full" disabled={signingIn}>
          {signingIn ? 'Signing in…' : 'Sign in'}
        </Button>
      </form>
    </div>
  );
}
