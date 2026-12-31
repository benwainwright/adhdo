import type { Loadable } from '#src/components/core/LoadStatus.tsx';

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

export function toLoadablePair<First, Second>(
  first: Loadable<First>,
  second: Loadable<Second>,
): Loadable<{ readonly first: First; readonly second: Second }> {
  if (first.kind === 'ready' && second.kind === 'ready') {
    return { kind: 'ready', data: { first: first.data, second: second.data } };
  }
  return { kind: first.kind === 'failed' || second.kind === 'failed' ? 'failed' : 'loading' };
}
