import { calendarStatus, type CalendarStatus } from '@starter/core';
import { useQuery } from '@tanstack/react-query';
import { client } from '#src/data/client.ts';
import { toLoadable } from '#src/data/toLoadable.ts';

interface Answer {
  readonly ok: boolean;
  readonly json: () => Promise<unknown>;
}

const UNCHECKED: CalendarStatus = { kind: 'connected', checkedAt: null, busy: [] };

async function loadCalendar() {
  const response: Answer = await client.api.calendar.$get();
  if (!response.ok) {
    throw new Error('The calendar couldn’t be read');
  }
  return calendarStatus.parse(await response.json());
}

export function useCalendar() {
  const query = useQuery({ queryKey: ['calendar'], queryFn: loadCalendar });
  return {
    state: toLoadable(query),
    isPending: query.isPending,
    status: query.data ?? UNCHECKED,
    retry: () => void query.refetch(),
  };
}
