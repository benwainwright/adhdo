import type { Workload } from '@starter/core';
import type { Loadable } from './components/core/LoadStatus.tsx';
import { toLoadablePair } from './toLoadable.ts';
import { usePlan } from './usePlan.ts';
import { useProjects } from './useProjects.ts';
import { useResponsibilities } from './useResponsibilities.ts';
import { useTasks } from './useTasks.ts';

export function useWorkload() {
  const tasks = useTasks();
  const projects = useProjects();
  const responsibilities = useResponsibilities();
  const plan = usePlan();
  const loaded = toLoadablePair(
    toLoadablePair(tasks.state, projects.state),
    toLoadablePair(responsibilities.state, plan.state),
  );
  const state: Loadable<Workload> =
    loaded.kind === 'ready'
      ? {
          kind: 'ready',
          data: {
            tasks: loaded.data.first.first,
            projects: loaded.data.first.second,
            responsibilities: loaded.data.second.first,
            plan: loaded.data.second.second,
          },
        }
      : loaded;
  return {
    state,
    retry: () => {
      for (const { retry } of [tasks, projects, responsibilities, plan]) {
        retry();
      }
    },
  };
}
