import { Outlet } from 'react-router';
import { KnownWorkload, type WorkloadSource } from '#src/data/known-workload.ts';
import { useWorkload } from '#src/data/useWorkload.ts';
import { useClock } from '#src/hooks/useClock.ts';

export function WorkloadProvider() {
  const { state, retry } = useWorkload();
  const clock = useClock();
  const source: WorkloadSource = {
    state: state.kind === 'ready' ? { ...state, data: { workload: state.data, clock } } : state,
    retry,
  };
  return (
    <KnownWorkload value={source}>
      <Outlet />
    </KnownWorkload>
  );
}
