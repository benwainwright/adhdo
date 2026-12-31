import { describe, expect, it } from 'bun:test';
import {
  chooseMenu,
  describeReminder,
  findLastWeek,
  findPlanSize,
  findWeekCheck,
  findWeekRoom,
  isLongDay,
  isWantedReminder,
  listCandidates,
  listStuck,
  NO_CALENDAR,
  preferences,
  preparePlan,
  type CalendarStatus,
  type ReminderFacts,
  type WeekRecord,
} from '#src/index.ts';
import { makePlan, makeProject, makeResponsibility, makeTask } from '#test/support/make-work.ts';

const makeClock = (instant: string) => ({ now: new Date(instant), timeZone: 'Europe/London' });

const EMPTY: WeekRecord = {
  tasks: [],
  finished: [],
  projects: [],
  responsibilities: [],
  plan: null,
};

describe('the exhausted Wednesday', () => {
  const clock = makeClock('2027-01-06T19:00:00.000Z');
  const calendar: CalendarStatus = {
    kind: 'connected',
    checkedAt: '2027-01-06T18:55:00.000Z',
    busy: [
      {
        title: 'Workshop',
        startsAt: '2027-01-06T09:00:00.000Z',
        endsAt: '2027-01-06T17:30:00.000Z',
      },
    ],
  };

  it('knows it was a long day, and offers only something small', () => {
    expect(isLongDay({ calendar, clock, preferences: preferences.parse({}) }, '2027-01-06')).toBe(
      true,
    );
    const tasks = [
      makeTask('build', { effort: 'high', importance: 'high', estimateMinutes: 120 }),
      makeTask('sort', { effort: 'medium', importance: 'high' }),
      makeTask('bins', { effort: 'low', estimateMinutes: 5 }),
      makeTask('letter', { effort: 'low', estimateMinutes: 10 }),
    ];
    const candidates = listCandidates({ ...EMPTY, tasks }, clock);
    const { menu } = chooseMenu({
      candidates,
      shown: [],
      rejected: [],
      most: 1,
      energy: 'low',
      minutes: null,
    });
    expect(menu).toHaveLength(1);
    expect(['bins', 'letter']).toContain(menu[0]?.id ?? '');
  });
});

describe('the neglected task', () => {
  it('is asked about after three weeks, and left alone once it’s kept', () => {
    const consideredAt = '2027-01-04T09:00:00.000Z';
    const work = { ...EMPTY, tasks: [makeTask('shed', { consideredAt })] };
    expect(listStuck(work, makeClock('2027-01-24T18:00:00.000Z'))).toEqual([]);
    const clock = makeClock('2027-01-25T18:00:00.000Z');
    expect(listStuck(work, clock).map(({ id }) => id)).toEqual(['shed']);
    const kept = makeTask('shed', { consideredAt: clock.now.toISOString() });
    expect(listStuck({ ...work, tasks: [kept] }, clock)).toEqual([]);
  });
});

describe('the overwhelming week', () => {
  const clock = makeClock('2027-01-04T18:00:00.000Z');
  const PROJECTS = ['kitchen', 'garden', 'website', 'course'];
  const work = {
    ...EMPTY,
    tasks: [
      makeTask('tax', { dueDate: '2027-01-08' }),
      makeTask('passport', { dueDate: '2027-01-10' }),
      ...PROJECTS.map((projectId) => makeTask(`${projectId} step`, { projectId })),
    ],
    projects: PROJECTS.map((id) =>
      makeProject(id, { importance: id === 'garden' ? 'high' : 'normal' }),
    ),
    responsibilities: ['clean', 'water', 'laundry'].map((id) => makeResponsibility(id)),
  };

  it('puts deadlines first, then what matters most, and stops at what fits', () => {
    const circumstances = { calendar: NO_CALENDAR, clock, preferences: preferences.parse({}) };
    const { things } = findWeekRoom(circumstances, ['monday', 'tuesday', 'wednesday']);
    const plan = preparePlan({ workload: work, mode: 'steady', freeDays: things }, clock);
    const ids = plan.map(({ id }) => id);
    expect(new Set(ids.slice(0, 2))).toEqual(new Set(['passport', 'tax']));
    expect(ids).toContain('garden step');
    expect(ids).toHaveLength(findPlanSize('steady', things));
  });
});

describe('the week that didn’t happen', () => {
  const plan = makePlan({
    objectives: ['letter', 'bank', 'shed'].map((id) => ({ kind: 'task', id })),
  });
  const record: WeekRecord = {
    ...EMPTY,
    tasks: ['letter', 'bank', 'shed', 'other'].map((id) => makeTask(id)),
    plan,
  };

  it('notices midweek, while there is time to make it smaller', () => {
    expect(findWeekCheck(record, '2027-01-06')).toMatchObject({ moment: 'progress', moved: [] });
  });

  it('starts the next week gently, carrying over only what was chosen', () => {
    expect(findLastWeek(record, '2027-01-11')).toMatchObject({ pace: 'stopped', carried: [] });
    const clock = makeClock('2027-01-11T18:00:00.000Z');
    const next = preparePlan({ workload: record, mode: 'recovery' }, clock);
    expect(next).toHaveLength(2);
    expect(next.map(({ reason }) => reason)).not.toContain('carried');
  });
});

describe('the disappearing user', () => {
  const facts: ReminderFacts = {
    clock: makeClock('2027-01-20T19:05:00.000Z'),
    preferences: preferences.parse({}),
    lastActiveAt: '2027-01-06T12:00:00.000Z',
    checkedInOn: null,
    plannedWeek: '2027-01-04',
    oldestInboxAt: '2027-01-05T12:00:00.000Z',
    tasks: [makeTask('letter', { estimateMinutes: 10 })],
    finished: [],
    projects: [],
    responsibilities: [],
    plan: null,
    calendar: NO_CALENDAR,
  };

  it('offers one small way back in, and drops every other routine reminder', () => {
    expect(isWantedReminder('restart', facts)).toBe(true);
    for (const kind of ['weekly', 'midweek', 'inbox'] as const) {
      expect(isWantedReminder(kind, facts)).toBe(false);
    }
    const { body, url } = describeReminder('restart', facts);
    expect(url).toBe('/?suggest=letter');
    expect(body).toContain('about 10 minutes');
  });
});
