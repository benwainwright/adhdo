import { preferences, USUAL_PREFERENCES } from '@starter/core';
import { useQuery } from '@tanstack/react-query';
import { client } from '#src/data/client.ts';
import { toLoadable } from '#src/data/toLoadable.ts';

interface Answer {
  readonly ok: boolean;
  readonly json: () => Promise<unknown>;
}

async function loadPreferences() {
  const response: Answer = await client.api.preferences.$get();
  if (!response.ok) {
    throw new Error('The preferences couldn’t be read');
  }
  return preferences.parse(await response.json());
}

export function usePreferences() {
  const query = useQuery({ queryKey: ['preferences'], queryFn: loadPreferences });
  return {
    state: toLoadable(query),
    isPending: query.isPending,
    choices: query.data ?? USUAL_PREFERENCES,
    retry: () => void query.refetch(),
  };
}
