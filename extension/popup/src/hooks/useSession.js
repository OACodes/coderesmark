import { useCallback, useEffect, useRef, useState } from 'react';
import { sendMessage } from '../lib/messages';

const WRONG_CREDENTIALS = new Set(['INVALID_PASSWORD', 'USER_NOT_FOUND']);
const EMPTY_FIELDS = 'Enter your email and password.';
const BAD_CREDENTIALS = 'Email or password is incorrect.';
const FALLBACK_ERROR = 'Could not sign in. Try again.';

/**
 * Session model (frontend-workflow §5).
 *
 * status: 'loading' | 'signed-out' | 'signed-in' | 'expired' | 'offline'
 * `signedIn` drives the header's sign-out menu and stays true through expiry
 * and offline when a session existed.
 */
export default function useSession() {
  const [status, setStatus] = useState('loading');
  const [signedIn, setSignedIn] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [retrying, setRetrying] = useState(false);
  const [authError, setAuthError] = useState(null);
  const pendingCredentials = useRef(null);
  const checkToken = useRef(0);

  const checkStatus = useCallback(async () => {
    const id = ++checkToken.current;
    setRetrying(true);
    try {
      const data = await sendMessage('GET_AUTH_STATUS');
      if (id !== checkToken.current) return;
      if (data?.authenticated) {
        setSignedIn(true);
        setStatus('signed-in');
      } else if (data?.expired) {
        setSignedIn(true);
        setStatus('expired');
      } else if (data?.offline) {
        setSignedIn(true);
        setStatus('offline');
      } else {
        setSignedIn(false);
        setStatus('signed-out');
      }
    } catch (error) {
      if (id !== checkToken.current) return;
      if (error.code === 'SESSION_EXPIRED') {
        setSignedIn(true);
        setStatus('expired');
      } else {
        setStatus('offline');
      }
    } finally {
      if (id === checkToken.current) setRetrying(false);
    }
  }, []);

  useEffect(() => {
    checkStatus();
    return () => {
      checkToken.current += 1;
    };
  }, [checkStatus]);

  useEffect(() => {
    if (typeof chrome === 'undefined' || !chrome.runtime?.onMessage) return undefined;
    const onMessage = (message) => {
      if (message?.type !== 'AUTH_CHANGE') return;
      if (message.payload?.authenticated) return;
      pendingCredentials.current = null;
      if (message.payload?.expired) {
        setSignedIn(true);
        setStatus('expired');
      } else {
        setSignedIn(false);
        setStatus('signed-out');
      }
    };
    chrome.runtime.onMessage.addListener(onMessage);
    return () => chrome.runtime.onMessage.removeListener(onMessage);
  }, []);

  const signIn = useCallback(async (email, password) => {
    const cleanEmail = email.trim();
    if (!cleanEmail || !password) {
      setAuthError(EMPTY_FIELDS);
      return;
    }

    setAuthError(null);
    setSigningIn(true);
    pendingCredentials.current = { email: cleanEmail, password };

    try {
      await sendMessage('LOGIN', { email: cleanEmail, password });
      pendingCredentials.current = null;
      setSignedIn(true);
      setStatus('signed-in');
    } catch (error) {
      if (error.code === 'NETWORK_ERROR') {
        setStatus('offline');
        return;
      }
      pendingCredentials.current = null;
      setStatus('signed-out');
      if (WRONG_CREDENTIALS.has(error.code)) setAuthError(BAD_CREDENTIALS);
      else if (error.code) setAuthError(error.message || FALLBACK_ERROR);
      else setAuthError(FALLBACK_ERROR);
    } finally {
      setSigningIn(false);
    }
  }, []);

  const retry = useCallback(async () => {
    const credentials = pendingCredentials.current;
    if (credentials) {
      await signIn(credentials.email, credentials.password);
    } else {
      await checkStatus();
    }
  }, [checkStatus, signIn]);

  const showSignIn = useCallback(() => {
    pendingCredentials.current = null;
    setAuthError(null);
    // The expired session's tokens are already cleared; drop the header's
    // sign-out menu too so the signed-out surface is clean.
    setSignedIn(false);
    setStatus('signed-out');
  }, []);

  const signOut = useCallback(async () => {
    pendingCredentials.current = null;
    setAuthError(null);
    try {
      await sendMessage('LOGOUT');
    } catch {
      // The worker clears local tokens even when the API call fails.
    }
    setSignedIn(false);
    setStatus('signed-out');
  }, []);

  return { status, signedIn, signingIn, authError, signIn, signOut, retry, retrying, showSignIn };
}
