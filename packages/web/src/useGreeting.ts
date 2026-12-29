import { greeting } from '@starter/core';
import { useEffect, useState } from 'react';
import type { GreetingState } from './components/features/home/Welcome.tsx';
import { client } from './client.ts';

async function loadGreeting(): Promise<GreetingState> {
  const response = await client.api.greeting.$get();
  return response.ok
    ? { kind: 'ready', greeting: greeting.parse(await response.json()) }
    : { kind: 'failed' };
}

export function useGreeting() {
  const [state, setState] = useState<GreetingState>({ kind: 'loading' });
  useEffect(() => {
    if (state.kind === 'loading') {
      void loadGreeting()
        .then(setState)
        .catch(() => {
          setState({ kind: 'failed' });
        });
    }
  }, [state]);
  return {
    state,
    retry: () => {
      setState({ kind: 'loading' });
    },
  };
}
