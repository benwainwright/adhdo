import type { NewCheckIn } from '@starter/core';
import type { Loadable } from '#src/components/core/LoadStatus.tsx';
import { toLoadablePair } from '#src/data/toLoadable.ts';
import { useWeekData, type WeekData } from '#src/data/week/useWeekData.ts';
import { useCheckIn } from './useCheckIn.ts';

export interface HomeData extends WeekData {
  readonly checkIn: NewCheckIn | null;
}

export function useHomeData() {
  const week = useWeekData();
  const checkIn = useCheckIn();
  const loaded = toLoadablePair(week.state, checkIn.state);
  const state: Loadable<HomeData> =
    loaded.kind === 'ready'
      ? { kind: 'ready', data: { ...loaded.data.first, checkIn: loaded.data.second } }
      : loaded;
  return {
    state,
    retry: () => {
      week.retry();
      checkIn.retry();
    },
  };
}
