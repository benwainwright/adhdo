import type { Task, Workload } from '@starter/core';
import type { Loadable } from './components/core/LoadStatus.tsx';
import { toLoadablePair } from './toLoadable.ts';
import { useFinishedTasks } from './useTasks.ts';
import { useWorkload } from './useWorkload.ts';

export interface WeekData extends Workload {
  readonly finished: readonly Task[];
}

export function useWeekData() {
  const workload = useWorkload();
  const finished = useFinishedTasks();
  const loaded = toLoadablePair(workload.state, finished.state);
  const state: Loadable<WeekData> =
    loaded.kind === 'ready'
      ? { kind: 'ready', data: { ...loaded.data.first, finished: loaded.data.second } }
      : loaded;
  return {
    state,
    retry: () => {
      workload.retry();
      finished.retry();
    },
  };
}
