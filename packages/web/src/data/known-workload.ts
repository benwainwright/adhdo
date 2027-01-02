import type { Circumstances } from '@starter/core';
import { createContext, useContext } from 'react';
import type { Loadable } from '#src/components/core/LoadStatus.tsx';

export interface WorkloadSource {
  readonly state: Loadable<Circumstances>;
  readonly retry: () => void;
}

export const KnownWorkload = createContext<WorkloadSource>({
  state: { kind: 'loading' },
  retry: () => undefined,
});

export const useKnownWorkload = () => useContext(KnownWorkload);
