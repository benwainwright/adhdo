import { engagement, isReturning, type Clock } from '@starter/core';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { client } from './client.ts';

async function loadEngagement() {
  const response = await client.api.engagement.$get();
  return engagement.parse(await response.json());
}

export function useWelcome(clock: Clock) {
  const { data, isPending } = useQuery({ queryKey: ['engagement'], queryFn: loadEngagement });
  const [awaySince, setAwaySince] = useState<string | null>(null);
  const [closedFor, setClosedFor] = useState<string | null>(null);
  if (data && isReturning(data, clock) && data.lastActiveAt !== awaySince) {
    setAwaySince(data.lastActiveAt);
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
