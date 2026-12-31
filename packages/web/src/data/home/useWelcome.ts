import { engagement, isReturning, type Clock } from '@starter/core';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { client } from '#src/data/client.ts';
import { usePreferences } from '#src/data/settings/usePreferences.ts';

async function loadEngagement() {
  const response = await client.api.engagement.$get();
  return engagement.parse(await response.json());
}

export function useWelcome(clock: Clock) {
  const activity = useQuery({ queryKey: ['engagement'], queryFn: loadEngagement });
  const preferences = usePreferences();
  const [awaySince, setAwaySince] = useState<string | null>(null);
  const [closedFor, setClosedFor] = useState<string | null>(null);
  const isPending = activity.isPending || preferences.isPending;
  const lastActiveAt = activity.data?.lastActiveAt ?? null;
  const { daysAway } = preferences.choices;
  if (!isPending && lastActiveAt !== awaySince && isReturning({ lastActiveAt, daysAway }, clock)) {
    setAwaySince(lastActiveAt);
  }
  return {
    isPending,
    isWelcoming: awaySince !== null && awaySince !== closedFor,
    close: () => {
      setClosedFor(awaySince);
    },
  };
}

export type Welcome = Pick<ReturnType<typeof useWelcome>, 'isWelcoming' | 'close'>;
