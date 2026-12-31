import { listTiringWeekdays, recentCheckIns } from '@starter/core';
import { useQuery } from '@tanstack/react-query';
import { client } from '#src/data/client.ts';

async function loadRecent() {
  const response = await client.api['check-ins'].recent.$get();
  return recentCheckIns.parse(await response.json()).checkIns;
}

export function useTiringWeekdays() {
  const { data, isPending } = useQuery({ queryKey: ['check-in', 'recent'], queryFn: loadRecent });
  return { isPending, weekdays: listTiringWeekdays(data ?? []) };
}
