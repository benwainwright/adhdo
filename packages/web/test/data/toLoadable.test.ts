import { expect, it } from 'bun:test';
import type { Loadable } from '#src/components/core/LoadStatus.tsx';
import { toLoadablePair } from '#src/data/toLoadable.ts';

const ready: Loadable<number> = { kind: 'ready', data: 1 };
const loading: Loadable<number> = { kind: 'loading' };
const failed: Loadable<number> = { kind: 'failed' };

it.each([
  { first: ready, second: ready, pair: { kind: 'ready', data: { first: 1, second: 1 } } },
  { first: ready, second: loading, pair: { kind: 'loading' } },
  { first: loading, second: ready, pair: { kind: 'loading' } },
  { first: failed, second: loading, pair: { kind: 'failed' } },
  { first: ready, second: failed, pair: { kind: 'failed' } },
])('is $pair.kind when its parts are $first.kind and $second.kind', ({ first, second, pair }) => {
  expect(toLoadablePair(first, second)).toEqual(pair as never);
});
