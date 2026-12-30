import type { NewCheckIn, Workload } from '@starter/core';
import type { Loadable } from './components/core/LoadStatus.tsx';
import { toLoadablePair } from './toLoadable.ts';
import { useCheckIn } from './useCheckIn.ts';
import { useProjects } from './useProjects.ts';
import { useResponsibilities } from './useResponsibilities.ts';
import { useTasks } from './useTasks.ts';

export interface HomeData extends Workload {
  readonly checkIn: NewCheckIn | null;
}

export function useHomeData() {
  const tasks = useTasks();
  const projects = useProjects();
  const responsibilities = useResponsibilities();
  const checkIn = useCheckIn();
  const loaded = toLoadablePair(
    toLoadablePair(tasks.state, projects.state),
    toLoadablePair(responsibilities.state, checkIn.state),
  );
  const state: Loadable<HomeData> =
    loaded.kind === 'ready'
      ? {
          kind: 'ready',
          data: {
            tasks: loaded.data.first.first,
            projects: loaded.data.first.second,
            responsibilities: loaded.data.second.first,
            checkIn: loaded.data.second.second,
          },
        }
      : loaded;
  return {
    state,
    retry: () => {
      for (const { retry } of [tasks, projects, responsibilities, checkIn]) {
        retry();
      }
    },
  };
}
