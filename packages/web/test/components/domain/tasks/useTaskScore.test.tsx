import { renderHook } from '@testing-library/react';
import { expect, it, vi } from 'bun:test';
import { useTaskScore } from '#src/components/domain/tasks/TaskScore/useTaskScore.ts';
import { KnownWorkload, type WorkloadSource } from '#src/data/known-workload.ts';
import { CLOCK, PASSPORT, PLUMBER } from '#stories/sample-data.ts';
import { WORKLOAD } from '#test/support/stub-workload.ts';

const retry = vi.fn();
const READY: WorkloadSource = {
  state: { kind: 'ready', data: { workload: WORKLOAD, clock: CLOCK } },
  retry,
};

const renderScore = ({ task = PASSPORT, source = READY } = {}) =>
  renderHook(() => useTaskScore(task), {
    wrapper: ({ children }) => <KnownWorkload value={source}>{children}</KnownWorkload>,
  }).result.current;

it('explains a score in words, with the points each reason adds', () => {
  expect(renderScore().state).toEqual({
    kind: 'ready',
    data: {
      total: '5.31',
      hold: '',
      parts: [
        { text: 'You chose it for this week', points: '+5' },
        { text: 'It’s been on your list for a while', points: '+0.31' },
      ],
    },
  });
});

it('shows the points that are taken away', () => {
  expect(renderScore({ task: { ...PASSPORT, importance: 'low' } }).state).toMatchObject({
    data: { total: '4.31', parts: [{}, {}, { text: 'It’s only nice to do', points: '-1' }] },
  });
});

it('says why a task isn’t being suggested', () => {
  expect(renderScore({ task: PLUMBER }).state).toMatchObject({
    data: { hold: 'It isn’t being suggested at the moment, as it’s waiting on someone.' },
  });
});

it('says when something else has to be done first', () => {
  const task = { ...PLUMBER, status: 'available' as const, dependsOn: [PASSPORT.id] };
  expect(renderScore({ task }).state).toMatchObject({
    data: {
      hold: 'It isn’t being suggested at the moment, as something else has to be done first.',
    },
  });
});

it('passes on that the rest is loading or couldn’t be loaded', () => {
  expect(renderScore({ source: { state: { kind: 'failed' }, retry } })).toEqual({
    state: { kind: 'failed' },
    retry,
  });
  const { result } = renderHook(() => useTaskScore(PASSPORT));
  result.current.retry();
  expect(result.current.state).toEqual({ kind: 'loading' });
});
