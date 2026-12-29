import type { Credentials } from '@starter/core';
import { useEffect, useState } from 'react';
import {
  endSession,
  loadSession,
  register,
  startSession,
  type SessionState,
} from './session-requests.ts';

export function useSession() {
  const [state, setState] = useState<SessionState>({ kind: 'loading' });
  const [hasFailedToSignOut, setHasFailedToSignOut] = useState(false);
  useEffect(() => {
    if (state.kind === 'loading') {
      void loadSession()
        .then(setState)
        .catch(() => {
          setState({ kind: 'failed' });
        });
    }
  }, [state]);

  const signIn = async (credentials: Credentials) => {
    const { outcome, state: next = state } = await startSession(credentials);
    setState(next);
    return outcome;
  };

  const signOut = async () => {
    setHasFailedToSignOut(false);
    try {
      setState(await endSession());
    } catch {
      setHasFailedToSignOut(true);
    }
  };

  const retry = () => {
    setState({ kind: 'loading' });
  };

  return { state, hasFailedToSignOut, retry, register, signIn, signOut };
}
