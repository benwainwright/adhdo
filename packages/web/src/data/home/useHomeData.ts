import type { NewCheckIn, Workload } from '@starter/core';
import type { Loadable } from '#src/components/core/LoadStatus.tsx';
import { toLoadablePair } from '#src/data/toLoadable.ts';
import { useWorkload } from '#src/data/useWorkload.ts';
import { useCheckIn } from './useCheckIn.ts';

export interface HomeData extends Workload {
  readonly checkIn: NewCheckIn | null;
}

export function useHomeData() {
  const workload = useWorkload();
  const checkIn = useCheckIn();
  const loaded = toLoadablePair(workload.state, checkIn.state);
  const state: Loadable<HomeData> =
    loaded.kind === 'ready'
      ? { kind: 'ready', data: { ...loaded.data.first, checkIn: loaded.data.second } }
      : loaded;
  return {
    state,
    retry: () => {
      workload.retry();
      checkIn.retry();
    },
  };
}
