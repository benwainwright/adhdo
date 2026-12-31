import { latestPlan } from '@starter/core';
import { useQuery } from '@tanstack/react-query';
import { client } from '#src/data/client.ts';
import { toLoadable } from '#src/data/toLoadable.ts';

async function loadLatest() {
  const response = await client.api.plans.latest.$get();
  return latestPlan.parse(await response.json()).plan;
}

export function usePlan() {
  const latest = useQuery({ queryKey: ['plan'], queryFn: loadLatest });
  return { state: toLoadable(latest), retry: () => void latest.refetch() };
}
