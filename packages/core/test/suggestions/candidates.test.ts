import { describe, expect, it } from 'bun:test';
import { listCandidates, type Task, type Workload } from '#src/index.ts';
import { CLOCK, makeProject, makeResponsibility, makeTask } from '#test/support/make-work.ts';

const NOTHING: Workload = { tasks: [], projects: [], responsibilities: [] };

const list = (workload: Partial<Workload>) =>
  listCandidates({ ...NOTHING, ...workload }, CLOCK).map(({ id, reason }) => [id, reason]);

const findReason = (details: Partial<Task>) => list({ tasks: [makeTask('task', details)] })[0]?.[1];

describe('what can be suggested', () => {
  it('leaves out anything finished, waiting, put off or not hoped for yet', () => {
    const tasks = [
      makeTask('done', { status: 'completed' }),
      makeTask('let go', { status: 'archived' }),
      makeTask('waiting', { status: 'waiting' }),
      makeTask('deferred', { deferredUntil: '2027-01-05' }),
      makeTask('next week', { hopedFrom: '2027-01-11' }),
      makeTask('back today', { deferredUntil: '2027-01-04' }),
    ];
    expect(list({ tasks })).toEqual([['back today', 'ready']]);
  });

  it('leaves out a paused project and shows a deadline at risk elsewhere', () => {
    const projects = [makeProject('paused', { status: 'paused' }), makeProject('active')];
    const tasks = [
      makeTask('paused step', { projectId: 'paused' }),
      makeTask('active step', { projectId: 'active' }),
      makeTask('urgent', { dueDate: '2027-01-05' }),
    ];
    expect(list({ tasks, projects })).toEqual([['active step', 'project']]);
  });

  it('suggests the steps of a task instead of the task, until they are done', () => {
    const parent = makeTask('parent');
    const step = makeTask('step', { parentId: 'parent' });
    expect(list({ tasks: [parent, step] })).toEqual([['step', 'step']]);
    const done = { ...step, status: 'completed' as const };
    expect(list({ tasks: [parent, done] })).toEqual([['parent', 'ready']]);
    const resting = { ...parent, deferredUntil: '2027-01-05' };
    expect(list({ tasks: [resting, step] })).toEqual([]);
  });

  it('asks for the next step of an active project that has none', () => {
    const projects = [makeProject('stuck'), makeProject('paused', { status: 'paused' })];
    expect(listCandidates({ ...NOTHING, projects }, CLOCK)).toMatchObject([
      { id: 'stuck', reason: 'next-step', effort: 'low', group: 'project', bundle: 'stuck' },
    ]);
  });

  it('offers a neglected responsibility once, and more readily than a recent one', () => {
    const responsibilities = [
      makeResponsibility('new'),
      makeResponsibility('just back', { lastDoneOn: '2026-12-28' }),
      makeResponsibility('neglected', { lastDoneOn: '2026-10-01' }),
      makeResponsibility('done yesterday', { lastDoneOn: '2027-01-03' }),
    ];
    expect(list({ responsibilities })).toEqual([
      ['neglected', 'interval'],
      ['new', 'new'],
      ['just back', 'interval'],
    ]);
  });
});

describe('why it is suggested', () => {
  it.each([
    { details: { hopedUntil: '2027-01-04' }, reason: 'hoped' },
    { details: { hopedFrom: '2027-01-03' }, reason: 'opened' },
    { details: { hopedFrom: '2026-12-20', hopedUntil: '2027-01-08' }, reason: 'hoped' },
    { details: { hopedFrom: '2026-12-20' }, reason: 'ready' },
    { details: { hopedUntil: '2027-01-03' }, reason: 'ready' },
    { details: { dueDate: '2027-01-20' }, reason: 'deadline' },
    { details: { dueDate: '2027-03-20' }, reason: 'ready' },
    { details: { importance: 'high' as const }, reason: 'matters' },
    { details: { importance: 'low' as const }, reason: 'ready' },
    { details: { createdAt: '2026-12-01T09:00:00.000Z' }, reason: 'age' },
  ])('gives the strongest reason for $details', ({ details, reason }) => {
    expect(findReason(details)).toBe(reason);
  });

  it('never lets age outweigh what matters', () => {
    const tasks = [
      makeTask('ancient', { createdAt: '2020-01-01T09:00:00.000Z' }),
      makeTask('nice to do', { importance: 'low' }),
      makeTask('matters', { importance: 'high' }),
    ];
    expect(list({ tasks }).map(([id]) => id)).toEqual(['matters', 'ancient', 'nice to do']);
  });

  it('lets a small task rise further with age than one that asks for more', () => {
    const createdAt = '2026-11-01T09:00:00.000Z';
    const tasks = [
      makeTask('unknown', { createdAt }),
      makeTask('long', { createdAt, effort: 'low', estimateMinutes: 90 }),
      makeTask('short', { createdAt, estimateMinutes: 10 }),
      makeTask('easy', { createdAt, effort: 'low' }),
      makeTask('matters', { importance: 'high' }),
    ];
    const order = list({ tasks }).map(([id]) => id);
    expect(order).toEqual(['matters', 'short', 'easy', 'unknown', 'long']);
  });

  it('puts a step towards a close deadline ahead of what matters', () => {
    const tasks = [
      makeTask('matters', { importance: 'high' }),
      makeTask('talk', { dueDate: '2027-01-08' }),
      makeTask('outline', { parentId: 'talk' }),
      makeTask('trip', { dueDate: '2027-06-01' }),
      makeTask('look at maps', { parentId: 'trip' }),
    ];
    expect(list({ tasks })).toEqual([
      ['outline', 'deadline-step'],
      ['matters', 'matters'],
      ['look at maps', 'step'],
    ]);
  });

  it('puts the projects that matter most first, with or without a next step', () => {
    const projects = [
      makeProject('nice empty', { importance: 'low' }),
      makeProject('usual empty'),
      makeProject('vital empty', { importance: 'high' }),
      makeProject('nice', { importance: 'low' }),
      makeProject('vital', { importance: 'high' }),
    ];
    const tasks = [
      makeTask('nice step', { projectId: 'nice' }),
      makeTask('vital step', { projectId: 'vital' }),
    ];
    expect(list({ tasks, projects })).toEqual([
      ['vital empty', 'next-step'],
      ['vital step', 'project-matters'],
      ['usual empty', 'next-step'],
      ['nice empty', 'next-step'],
      ['nice step', 'project'],
    ]);
  });
});
