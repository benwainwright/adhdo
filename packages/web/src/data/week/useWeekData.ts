import type { Task, Workload } from '@starter/core';
import type { Loadable } from '#src/components/core/LoadStatus.tsx';
import { useFinishedTasks } from '#src/data/tasks/useTasks.ts';
import { toLoadablePair } from '#src/data/toLoadable.ts';
import { useWorkload } from '#src/data/useWorkload.ts';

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
