import { describeTaskScore, type Task } from '@starter/core';
import type { Loadable } from '#src/components/core/LoadStatus.tsx';
import { useKnownWorkload } from '#src/data/known-workload.ts';
import { describeScore } from './describe-score.ts';

export function useTaskScore(task: Task) {
  const { state, retry } = useKnownWorkload();
  const described: Loadable<ReturnType<typeof describeScore>> =
    state.kind === 'ready'
      ? { kind: 'ready', data: describeScore(describeTaskScore(task, state.data)) }
      : state;
  return { state: described, retry };
}
