import { describe, expect, it } from 'bun:test';
import {
  chooseMenu,
  describeTaskScore,
  listCandidates,
  type Hold,
  type Task,
  type Workload,
} from '#src/index.ts';
import { CLOCK, makePlan, makeProject, makeTask } from '#test/support/make-work.ts';

const NOTHING: Workload = { tasks: [], projects: [], responsibilities: [] };

const explain = (details: Partial<Task>, others: Partial<Workload> = {}) => {
  const task = makeTask('task', details);
  const workload = { ...NOTHING, ...others, tasks: [task, ...(others.tasks ?? [])] };
  return describeTaskScore(task, { workload, clock: CLOCK });
};

describe('what makes up a score', () => {
  it('has nothing to add for a plain new task', () => {
    expect(explain({})).toEqual({ total: 0, parts: [], hold: null });
  });

  it('lists everything that counts, the strongest first', () => {
    const details = {
      projectId: 'shelves',
      importance: 'high',
      effort: 'high',
      obstacle: 'tiring',
      hopedFrom: '2027-01-01',
      createdAt: '2026-12-21T18:00:00.000Z',
    } as const;
    const projects = [makeProject('shelves', { importance: 'high' })];
    const plan = makePlan({ objectives: [{ kind: 'task', id: 'task' }] });
    expect(explain(details, { projects, plan })).toEqual({
      total: 13.92,
      parts: [
        { reason: 'planned', points: 5 },
        { reason: 'opened', points: 2.29 },
        { reason: 'matters', points: 2 },
        { reason: 'uses-energy', points: 1.5 },
        { reason: 'project-matters', points: 1.25 },
        { reason: 'project', points: 1 },
        { reason: 'tiring', points: 0.5 },
        { reason: 'age', points: 0.38 },
      ],
      hold: null,
    });
  });

  it('shows what takes points away', () => {
    const projects = [makeProject('shelves', { importance: 'low' })];
    expect(explain({ importance: 'low', projectId: 'shelves' }, { projects })).toEqual({
      total: -1,
      parts: [
        { reason: 'project', points: 1 },
        { reason: 'nice-to-do', points: -1 },
        { reason: 'project-nice-to-do', points: -1 },
      ],
      hold: null,
    });
  });

  it('agrees with the order of the menu', () => {
    const tasks = [
      makeTask('hoped', { hopedUntil: '2027-01-05' }),
      makeTask('matters', { importance: 'high', effort: 'high' }),
      makeTask('medium', { effort: 'medium' }),
    ];
    const workload = { ...NOTHING, tasks };
    const candidates = listCandidates(workload, CLOCK);
    const choices = { minutes: null, shown: [], rejected: [] };
    const { menu } = chooseMenu({ candidates, energy: 'high', ...choices });
    const findTotal = (task: Task) => describeTaskScore(task, { workload, clock: CLOCK }).total;
    const ranked = tasks.toSorted((first, second) => findTotal(second) - findTotal(first));
    expect(ranked.map(({ id }) => id)).toEqual(['matters', 'hoped', 'medium']);
    expect(menu.map(({ id }) => id)).toEqual(['matters', 'hoped', 'medium']);
  });
});

interface Held {
  readonly hold: Hold;
  readonly details?: Partial<Task>;
  readonly workload?: Partial<Workload>;
}

const HELD: readonly Held[] = [
  { hold: 'deadline-risk', details: { dueDate: '2027-01-05' } },
  { hold: 'waiting', details: { status: 'waiting' } },
  { hold: 'finished', details: { status: 'completed' } },
  { hold: 'deferred', details: { deferredUntil: '2027-01-05' } },
  { hold: 'not-yet', details: { hopedFrom: '2027-01-11' } },
  {
    hold: 'parent',
    details: { parentId: 'parent' },
    workload: { tasks: [makeTask('parent', { deferredUntil: '2027-01-05' })] },
  },
  {
    hold: 'project',
    details: { projectId: 'shelves' },
    workload: { projects: [makeProject('shelves', { status: 'paused' })] },
  },
  { hold: 'steps', workload: { tasks: [makeTask('step', { parentId: 'task' })] } },
  { hold: 'put-off', details: { timesDeferred: 3 } },
];

it.each(HELD)('says when a task is held back: $hold', ({ hold, details = {}, workload = {} }) => {
  expect(explain(details, workload).hold).toBe(hold);
});
