import { describe, expect, it } from 'bun:test';
import {
  findExtra,
  findLastWeek,
  findWeekCheck,
  preparePlan,
  shortenPlan,
  type Objective,
  type WeekRecord,
} from '#src/index.ts';
import { CLOCK, makePlan, makeProject, makeTask } from '#test/support/make-work.ts';

const listTasks = (...ids: string[]): Objective[] => ids.map((id) => ({ kind: 'task', id }));

const finish = (id: string, details = {}) =>
  makeTask(id, { status: 'completed', finishedAt: '2027-01-05T10:00:00.000Z', ...details });

it('does not count a step as movement without knowing when it was done', () => {
  const objectives: Objective[] = [{ kind: 'project', id: 'shelves' }];
  const record: WeekRecord = {
    tasks: [],
    finished: [finish('measure', { projectId: 'shelves', finishedAt: null })],
    projects: [makeProject('shelves')],
    responsibilities: [],
    plan: makePlan({ objectives }),
  };
  expect(findWeekCheck(record, '2027-01-06')?.moved).toEqual([]);
});

const WEEK: WeekRecord = {
  tasks: [makeTask('letter'), makeTask('bank'), makeTask('shed'), makeTask('spare')],
  finished: [finish('bins'), finish('measure', { projectId: 'shelves' })],
  projects: [makeProject('shelves'), makeProject('garden')],
  responsibilities: [],
  plan: makePlan({
    objectives: [
      ...listTasks('bins', 'letter', 'bank', 'shed'),
      { kind: 'project', id: 'shelves' },
      { kind: 'project', id: 'garden' },
    ],
  }),
};

describe('checking in on the week', () => {
  it.each([
    { today: '2027-01-05', moment: undefined },
    { today: '2027-01-06', moment: 'progress' },
    { today: '2027-01-07', moment: 'progress' },
    { today: '2027-01-08', moment: 'wrap-up' },
    { today: '2027-01-09', moment: 'wrap-up' },
    { today: '2027-01-10', moment: undefined },
  ] as const)('asks $moment on $today', ({ today, moment }) => {
    expect(findWeekCheck(WEEK, today)?.moment).toBe(moment);
  });

  it.each([
    { checkedOn: '2027-01-05', today: '2027-01-06', isAsking: true },
    { checkedOn: '2027-01-06', today: '2027-01-07', isAsking: false },
    { checkedOn: '2027-01-07', today: '2027-01-08', isAsking: true },
    { checkedOn: '2027-01-08', today: '2027-01-09', isAsking: false },
  ])('asks once each time: $checkedOn, $today', ({ checkedOn, today, isAsking }) => {
    const plan = { ...makePlan(), objectives: listTasks('letter'), checkedOn };
    expect(findWeekCheck({ ...WEEK, plan }, today) !== undefined).toBe(isAsking);
  });

  it('has nothing to ask about an empty week, or one where everything was deleted', () => {
    expect(findWeekCheck({ ...WEEK, plan: null }, '2027-01-06')).toBeUndefined();
    expect(findWeekCheck({ ...WEEK, plan: makePlan() }, '2027-01-06')).toBeUndefined();
    const plan = makePlan({ objectives: listTasks('gone') });
    expect(findWeekCheck({ ...WEEK, plan }, '2027-01-06')).toBeUndefined();
  });

  it('counts a project that moved, without calling it finished', () => {
    const check = findWeekCheck(WEEK, '2027-01-06');
    expect(check).toMatchObject({ total: 6, moved: [{ id: 'bins' }, { id: 'shelves' }] });
    expect(check?.leftovers.map(({ id }) => id)).toEqual([
      'letter',
      'bank',
      'shed',
      'shelves',
      'garden',
    ]);
  });
});

describe('changing the week part way through', () => {
  const plan = makePlan({ objectives: listTasks('bins', 'letter', 'bank', 'shed', 'due') });
  const tasks = [...WEEK.tasks, makeTask('due', { dueDate: '2027-01-10' })];

  it('makes it smaller, keeping what is done, what is due and half the rest', () => {
    const smaller = shortenPlan(plan, { ...WEEK, tasks });
    expect(smaller?.objectives.map(({ id }) => id)).toEqual(['bins', 'letter', 'due']);
    expect(smaller).toMatchObject({ week: plan.week, mode: plan.mode });
  });

  it('cannot make it smaller once only real deadlines are left', () => {
    expect(
      shortenPlan({ ...plan, objectives: listTasks('bins', 'due') }, { ...WEEK, tasks }),
    ).toBeUndefined();
  });

  it('adds one thing at a time, until there is nothing to add', () => {
    expect(findExtra({ ...WEEK, plan, projects: [] }, CLOCK)?.id).toBe('spare');
    expect(findExtra({ ...WEEK, plan, tasks: [], projects: [] }, CLOCK)).toBeUndefined();
    expect(findExtra({ ...WEEK, plan: null, projects: [] }, CLOCK)?.id).toBe('letter');
    const many = Array.from({ length: 12 }, (_item, index) => String(index));
    const full = { ...plan, objectives: listTasks(...many) };
    expect(findExtra({ ...WEEK, plan: full }, CLOCK)).toBeUndefined();
  });
});

const look = (ids: readonly string[]) => {
  const plan = makePlan({ week: '2026-12-28', objectives: listTasks(...ids) });
  return findLastWeek({ ...WEEK, plan }, '2027-01-04');
};

describe('learning from the week before', () => {
  it.each([
    { ids: ['letter', 'bank', 'shed'], pace: 'stopped', most: undefined },
    { ids: ['bins', 'letter', 'bank', 'shed'], pace: 'slower', most: 2 },
    { ids: ['bins', 'letter'], pace: 'steady', most: undefined },
    { ids: ['bins'], pace: 'finished', most: undefined },
    { ids: [], pace: 'steady', most: undefined },
  ])('calls $ids $pace', ({ ids, pace, most }) => {
    expect(look(ids)).toMatchObject({ pace, most });
  });

  it('only looks at the week just before', () => {
    expect(findLastWeek(WEEK, '2027-01-18')).toBeUndefined();
    expect(findLastWeek({ ...WEEK, plan: null }, '2027-01-04')).toBeUndefined();
  });

  it('starts from what someone chose to carry on with, within the size of the week', () => {
    const workload = {
      tasks: [
        makeTask('great', { importance: 'high' }),
        makeTask('letter'),
        makeTask('measure', { projectId: 'shelves' }),
        makeTask('cut', { projectId: 'shelves' }),
      ],
      projects: [makeProject('shelves')],
      responsibilities: [],
    };
    const options = { workload, mode: 'steady', carried: ['letter', 'shelves', 'gone'] } as const;
    const proposed = preparePlan({ ...options, most: 3 }, CLOCK);
    expect(proposed.map(({ id, reason }) => [id, reason])).toEqual([
      ['measure', 'carried'],
      ['letter', 'carried'],
      ['great', 'matters'],
    ]);
  });
});
