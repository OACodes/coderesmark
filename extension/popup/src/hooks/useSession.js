import { useCallback, useEffect, useState } from 'react';
import { sendMessage } from '../lib/messages';

/**
 * Ticket 1 only needs the three top-level states. Ticket 3 owns the full
 * session model: expired sessions, the offline panel, sign-in and retry.
 *
 * status: 'loading' | 'signed-out' | 'signed-in'
 */
export default function useSession() {
  const [status, setStatus] = useState('loading');

  useEffect(() => {
    let cancelled = false;

    sendMessage('GET_AUTH_STATUS')
      .then((data) => {
        if (cancelled) return;
        setStatus(data?.authenticated ? 'signed-in' : 'signed-out');
      })
      .catch(() => {
        // An unreachable worker is indistinguishable from signed-out until
        // ticket 3 adds the offline panel.
        if (!cancelled) setStatus('signed-out');
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const signOut = useCallback(async () => {
    try {
      await sendMessage('LOGOUT');
    } catch {
      // The worker clears local tokens even when the API call fails.
    }
    setStatus('signed-out');
  }, []);

  return { status, signOut };
}
