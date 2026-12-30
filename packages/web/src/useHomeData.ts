import type { NewCheckIn, Workload } from '@starter/core';
import type { Loadable } from './components/core/LoadStatus.tsx';
import { toLoadablePair } from './toLoadable.ts';
import { useCheckIn } from './useCheckIn.ts';
import { useWorkload } from './useWorkload.ts';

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
