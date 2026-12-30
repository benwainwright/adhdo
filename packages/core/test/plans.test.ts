import { expect, it } from 'bun:test';
import {
  findCurrentPlan,
  findMenuSize,
  findPlanWeek,
  listCandidates,
  listPlannedItems,
  preparePlan,
  weeklyPlan,
  type Mode,
  type Objective,
  type WeeklyPlan,
  type Workload,
} from '#src/index.ts';
import { CLOCK, makeProject, makeResponsibility, makeTask, TODAY } from './support/make-work.ts';

const NOTHING: Workload = { tasks: [], projects: [], responsibilities: [] };

const makePlan = (...objectives: Objective[]): WeeklyPlan => ({
  week: TODAY,
  mode: 'steady',
  objectives,
  reflection: '',
});

it.each([
  { today: '2027-01-02', week: '2026-12-28' },
  { today: '2027-01-03', week: '2027-01-04' },
  { today: '2027-01-04', week: '2027-01-04' },
  { today: '2027-01-09', week: '2027-01-04' },
])('plans the week from $week on $today, so Sunday looks ahead', ({ today, week }) => {
  expect(findPlanWeek(today)).toBe(week);
});

it('starts each week afresh instead of carrying an old plan over', () => {
  const plan = makePlan();
  expect(findCurrentPlan(plan, '2027-01-08')).toBe(plan);
  expect(findCurrentPlan(plan, '2027-01-11')).toBeUndefined();
  expect(findCurrentPlan(null, TODAY)).toBeUndefined();
});

it('only accepts a week that starts on a Monday', () => {
  expect(weeklyPlan.safeParse(makePlan()).success).toBe(true);
  expect(weeklyPlan.safeParse({ ...makePlan(), week: '2027-01-05' }).success).toBe(false);
});

it('puts what was planned, and the steps inside it, ahead of the rest', () => {
  const workload: Workload = {
    tasks: [
      makeTask('urgent', { importance: 'high' }),
      makeTask('chosen'),
      makeTask('step', { projectId: 'shelves' }),
      makeTask('part', { parentId: 'big' }),
      makeTask('big'),
    ],
    projects: [makeProject('shelves'), makeProject('garden')],
    responsibilities: [makeResponsibility('bathroom'), makeResponsibility('oven')],
    plan: makePlan(
      { kind: 'task', id: 'chosen' },
      { kind: 'project', id: 'shelves' },
      { kind: 'task', id: 'big' },
      { kind: 'project', id: 'garden' },
      { kind: 'responsibility', id: 'bathroom' },
    ),
  };
  const candidates = listCandidates(workload, CLOCK);
  const [first, second, third, fourth, fifth, ...rest] = candidates;
  const planned = [first, second, third, fourth, fifth].map((each) => each?.id);
  expect(new Set(planned)).toEqual(new Set(['chosen', 'step', 'part', 'garden', 'bathroom']));
  expect(rest.map(({ id }) => id)).toEqual(['urgent', 'oven']);
  expect(candidates.find(({ id }) => id === 'chosen')?.reason).toBe('planned');
  expect(candidates.find(({ id }) => id === 'garden')?.reason).toBe('next-step');
});

const MANY = {
  ...NOTHING,
  tasks: [
    makeTask('hard', { effort: 'high', importance: 'high' }),
    ...['a', 'b', 'c', 'd', 'e', 'f', 'g'].map((id) => makeTask(id, { effort: 'low' })),
  ],
};

it.each([
  { mode: 'recovery', size: 2, isHard: false },
  { mode: 'steady', size: 4, isHard: true },
  { mode: 'momentum', size: 6, isHard: true },
] as const)('proposes $size things for a $mode week', ({ mode, size, isHard }) => {
  const proposed = preparePlan({ workload: MANY, mode }, CLOCK).map(({ id }) => id);
  expect(proposed).toHaveLength(size);
  expect(proposed.includes('hard')).toBe(isHard);
});

it.each(['recovery', 'steady'] as const)(
  'starts a %s week with every deadline inside it, however hard',
  (mode) => {
    const tasks = [
      makeTask('next week', { dueDate: '2027-01-12', effort: 'medium', estimateMinutes: 20 }),
      ...['one', 'two', 'three'].map((id) =>
        makeTask(id, { dueDate: '2027-01-10', effort: 'medium', estimateMinutes: 20 }),
      ),
      makeTask('easy', { effort: 'low' }),
    ];
    const proposed = preparePlan({ workload: { ...NOTHING, tasks }, mode }, CLOCK);
    expect(proposed.slice(0, 3).map(({ id }) => id)).toEqual(['one', 'two', 'three']);
    expect(proposed).toHaveLength(mode === 'recovery' ? 3 : 4);
  },
);

it.each<[Mode | undefined, number]>([
  ['recovery', 2],
  ['momentum', 3],
  [undefined, 3],
])('suggests less in a recovery week (%s: %i)', (mode, size) => {
  expect(findMenuSize(mode)).toBe(size);
});

it('says what is done and quietly leaves out what was let go', () => {
  const workload: Workload = {
    tasks: [
      makeTask('done', { status: 'completed' }),
      makeTask('open'),
      makeTask('dropped', { status: 'archived' }),
    ],
    projects: [makeProject('shelves')],
    responsibilities: [
      makeResponsibility('bathroom', { lastDoneOn: '2027-01-03' }),
      makeResponsibility('oven', { lastDoneOn: '2027-01-02' }),
      makeResponsibility('plants'),
      makeResponsibility('car', { status: 'archived' }),
    ],
  };
  const plan = makePlan(
    ...['done', 'open', 'dropped', 'gone'].map((id) => ({ kind: 'task' as const, id })),
    ...['shelves', 'missing'].map((id) => ({ kind: 'project' as const, id })),
    ...['bathroom', 'oven', 'plants', 'car', 'lost'].map((id) => ({
      kind: 'responsibility' as const,
      id,
    })),
  );
  const items = listPlannedItems(plan, workload).map(({ title, isDone }) => [title, isDone]);
  expect(items).toEqual([
    ['done', true],
    ['open', false],
    ['shelves', false],
    ['bathroom', true],
    ['oven', false],
    ['plants', false],
  ]);
});
