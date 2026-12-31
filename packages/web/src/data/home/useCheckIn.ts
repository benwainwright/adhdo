import { latestCheckIn } from '@starter/core';
import { useQuery } from '@tanstack/react-query';
import { client } from '#src/data/client.ts';
import { toLoadable } from '#src/data/toLoadable.ts';

async function loadLatest() {
  const response = await client.api['check-ins'].latest.$get();
  return latestCheckIn.parse(await response.json()).checkIn;
}

export function useCheckIn() {
  const latest = useQuery({ queryKey: ['check-in'], queryFn: loadLatest });
  return { state: toLoadable(latest), retry: () => void latest.refetch() };
}
