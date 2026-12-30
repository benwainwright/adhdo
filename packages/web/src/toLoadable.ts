import type { Loadable } from './components/core/LoadStatus.tsx';

interface Query<Data> {
  readonly data: Data | undefined;
  readonly isPending: boolean;
}

export function toLoadable<Data>({ data, isPending }: Query<Data>): Loadable<Data> {
  if (data !== undefined) {
    return { kind: 'ready', data };
  }
  return { kind: isPending ? 'loading' : 'failed' };
}
