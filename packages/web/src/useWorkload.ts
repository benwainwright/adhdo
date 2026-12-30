import type { Workload } from '@starter/core';
import type { Loadable } from './components/core/LoadStatus.tsx';
import { toLoadablePair } from './toLoadable.ts';
import { useFreeTime } from './useFreeTime.ts';
import { usePlan } from './usePlan.ts';
import { useProjects } from './useProjects.ts';
import { useResponsibilities } from './useResponsibilities.ts';
import { useTasks } from './useTasks.ts';

function useTiming() {
  const { state: plan, retry } = usePlan();
  const { isPending, fullDays } = useFreeTime();
  const state: Loadable<Pick<Workload, 'plan' | 'fullDays'>> =
    plan.kind === 'ready' ? { kind: 'ready', data: { plan: plan.data, fullDays } } : plan;
  return { retry, state: isPending ? { kind: 'loading' as const } : state };
}

export function useWorkload() {
  const tasks = useTasks();
  const projects = useProjects();
  const responsibilities = useResponsibilities();
  const timing = useTiming();
  const loaded = toLoadablePair(
    toLoadablePair(tasks.state, projects.state),
    toLoadablePair(responsibilities.state, timing.state),
  );
  const state: Loadable<Workload> =
    loaded.kind === 'ready'
      ? {
          kind: 'ready',
          data: {
            tasks: loaded.data.first.first,
            projects: loaded.data.first.second,
            responsibilities: loaded.data.second.first,
            ...loaded.data.second.second,
          },
        }
      : loaded;
  return {
    state,
    retry: () => {
      for (const { retry } of [tasks, projects, responsibilities, timing]) {
        retry();
      }
    },
  };
}
