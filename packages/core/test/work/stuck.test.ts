import { describe, expect, it } from 'bun:test';
import {
  countDeferrals,
  isReturning,
  listCandidates,
  listStuck,
  listStuckOrAside,
  type TaskChange,
  type Workload,
} from '#src/index.ts';
import { CLOCK, makePlan, makeProject, makeTask } from '#test/support/make-work.ts';

const LONG_AGO = '2026-11-01T09:00:00.000Z';
const NOTHING: Workload = { tasks: [], projects: [], responsibilities: [] };

const list = (workload: Partial<Workload>) =>
  listStuck({ ...NOTHING, ...workload }, CLOCK).map(({ id }) => id);

describe('what is worth a second look', () => {
  it('asks about what keeps being put off or has been here a long time, oldest first', () => {
    const tasks = [
      makeTask('put off', { timesDeferred: 3 }),
      makeTask('put off twice', { timesDeferred: 2 }),
      makeTask('old', { consideredAt: LONG_AGO }),
      makeTask('recent'),
    ];
    const projects = [
      makeProject('quiet', { movedAt: '2026-10-01T09:00:00.000Z' }),
      makeProject('moving'),
      makeProject('paused', { status: 'paused', movedAt: LONG_AGO }),
    ];
    expect(list({ tasks, projects })).toEqual(['quiet', 'old', 'put off']);
    expect(listStuck({ ...NOTHING, tasks }, CLOCK)).toMatchObject([
      { id: 'old', isPutOff: false },
      { id: 'put off', isPutOff: true },
    ]);
  });

  it('asks about something nobody has looked at for three weeks', () => {
    const tasks = [
      makeTask('three weeks', { consideredAt: '2026-12-14T09:00:00.000Z' }),
      makeTask('nearly', { consideredAt: '2026-12-15T09:00:00.000Z' }),
    ];
    expect(list({ tasks })).toEqual(['three weeks']);
  });

  it('leaves alone what is planned, resting, just back or has a deadline', () => {
    const tasks = [
      makeTask('planned', { timesDeferred: 5 }),
      makeTask('resting', { timesDeferred: 5, deferredUntil: '2027-02-01' }),
      makeTask('just back', { consideredAt: LONG_AGO, deferredUntil: '2027-01-04' }),
      makeTask('hoped for', { consideredAt: LONG_AGO, hopedFrom: '2027-01-01' }),
      makeTask('real deadline', { consideredAt: LONG_AGO, dueDate: '2027-06-01' }),
    ];
    const projects = [makeProject('planned project', { movedAt: LONG_AGO })];
    const objectives = [
      { kind: 'task' as const, id: 'planned' },
      { kind: 'project' as const, id: 'planned project' },
    ];
    expect(list({ tasks, projects, plan: makePlan({ objectives }) })).toEqual([]);
  });

  it('stops suggesting what keeps being put off, but never what is only old', () => {
    const tasks = [
      makeTask('put off', { timesDeferred: 3 }),
      makeTask('old', { createdAt: LONG_AGO, consideredAt: LONG_AGO }),
      makeTask('fresh'),
    ];
    const suggested = listCandidates({ ...NOTHING, tasks }, CLOCK).map(({ id }) => id);
    expect(suggested).toEqual(['old', 'fresh']);
  });
});

describe('what was set aside', () => {
  const tasks = [
    makeTask('no news', { status: 'waiting', consideredAt: '2026-12-21T09:00:00.000Z' }),
    makeTask('recent', { status: 'waiting', consideredAt: '2026-12-22T09:00:00.000Z' }),
    makeTask('available', { consideredAt: '2026-12-21T09:00:00.000Z' }),
    makeTask('in a pause', { status: 'waiting', consideredAt: LONG_AGO, projectId: 'dream' }),
    makeTask('in a project', { status: 'waiting', consideredAt: LONG_AGO, projectId: 'moving' }),
  ];
  const projects = [
    makeProject('dream', { status: 'paused', movedAt: '2026-12-07T09:00:00.000Z' }),
    makeProject('just paused', { status: 'paused' }),
    makeProject('moving', { movedAt: '2026-12-06T09:00:00.000Z' }),
    makeProject('finished', { status: 'completed', movedAt: LONG_AGO }),
  ];

  it('comes up again after a while, oldest first, when it is asked for', () => {
    const workload = { ...NOTHING, tasks, projects };
    const items = listStuckOrAside(workload, CLOCK).map(({ id }) => id);
    expect(items).toEqual(['in a project', 'moving', 'dream', 'no news']);
    expect(list({ tasks, projects })).toEqual(['moving']);
  });
});

it.each<{ change: TaskChange; from: number; until?: string; count: number }>([
  { change: { kind: 'defer', until: '2027-02-01' }, from: 1, count: 2 },
  { change: { kind: 'defer', until: '2027-02-01' }, from: 3, count: 1 },
  { change: { kind: 'defer', until: null }, from: 2, until: '2027-02-01', count: 1 },
  { change: { kind: 'reopen' }, from: 0, until: '2027-02-01', count: 0 },
  { change: { kind: 'reopen' }, from: 2, count: 2 },
  { change: { kind: 'keep' }, from: 3, count: 0 },
  { change: { kind: 'wait' }, from: 2, count: 2 },
])('counts $count after $change.kind from $from', ({ change, from, until = null, count }) => {
  expect(countDeferrals({ timesDeferred: from, deferredUntil: until }, change)).toBe(count);
});

it.each([
  { lastActiveAt: null, returning: false },
  { lastActiveAt: '2026-12-29T09:00:00.000Z', returning: false },
  { lastActiveAt: '2026-12-28T23:00:00.000Z', returning: true },
])('welcomes someone back after a week away: $lastActiveAt', ({ lastActiveAt, returning }) => {
  expect(isReturning({ lastActiveAt }, CLOCK)).toBe(returning);
});
