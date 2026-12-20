import Header from './views/Header';
import SignInPanel from './views/SignInPanel';
import ErrorPanel from './views/ErrorPanel';
import SkeletonRows from './views/SkeletonRows';
import useSession from './hooks/useSession';

/**
 * Composition root and state router, nothing else. One scrolling surface:
 * the header is fixed, the main area is the only thing that scrolls.
 *
 * The signed-in body is intentionally empty until the save card (ticket 4)
 * and the list (ticket 6) land.
 */
export default function App() {
  const {
    status,
    signedIn,
    signingIn,
    authError,
    signIn,
    signOut,
    retry,
    retrying,
    showSignIn,
  } = useSession();

  return (
    <div className="flex h-[600px] w-[400px] flex-col overflow-hidden bg-paper text-ink">
      <Header signedIn={signedIn} onSignOut={signOut} />
      <main className="min-h-0 flex-1 overflow-y-auto">
        {status === 'loading' && <SkeletonRows />}
        {status === 'signed-out' && (
          <SignInPanel onSignIn={signIn} signingIn={signingIn} error={authError} />
        )}
        {status === 'expired' && <ErrorPanel kind="session-expired" onAction={showSignIn} />}
        {status === 'offline' && (
          <ErrorPanel kind="offline" onAction={retry} pending={retrying || signingIn} />
        )}
      </main>
    </div>
  );
}
