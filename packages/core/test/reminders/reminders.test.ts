import { describe, expect, it } from 'bun:test';
import {
  describeReminder,
  findQuietEnd,
  isWantedReminder,
  listReminders,
  NO_CALENDAR,
  preferences,
  type Preferences,
  type ReminderFacts,
} from '#src/index.ts';
import { makeProject, makeResponsibility, makeTask } from '#test/support/make-work.ts';

const at = (instant: string) => ({ now: new Date(instant), timeZone: 'Europe/London' });
const choose = (choices: Partial<Preferences> = {}) => preferences.parse(choices);

const SUNDAY = '2027-01-03T18:05:00Z';
const TUESDAY = '2027-01-05T19:05:00Z';
const SATURDAY = '2027-01-09T11:05:00Z';
const DAY_BEFORE = '2027-01-12T09:05:00Z';

const TAX = makeTask('tax', { title: 'File tax return', dueDate: '2027-01-13' });

const makeFacts = (instant: string, facts: Partial<ReminderFacts> = {}): ReminderFacts => ({
  clock: at(instant),
  preferences: choose(),
  lastActiveAt: '2027-01-03T12:00:00.000Z',
  checkedInOn: null,
  plannedWeek: null,
  oldestInboxAt: null,
  tasks: [],
  projects: [],
  responsibilities: [],
  plan: null,
  calendar: NO_CALENDAR,
  ...facts,
});

const listKeys = (instant: string, facts: Partial<ReminderFacts> = {}) =>
  listReminders(makeFacts(instant, facts)).map(({ key }) => key);

describe('routine reminders', () => {
  it('suggests planning the next week, unless it is already planned', () => {
    expect(listKeys(SUNDAY)).toEqual(['weekly:2027-01-03']);
    expect(listKeys(SUNDAY, { plannedWeek: '2027-01-04' })).toEqual([]);
    expect(listKeys(SUNDAY, { preferences: choose({ weeklyDay: null }) })).toEqual([]);
  });

  it('offers the same weekly reminder for a few days, until the week is planned', () => {
    const monday = '2027-01-04T18:05:00Z';
    const wednesday = '2027-01-06T18:05:00Z';
    expect(listKeys(monday)).toEqual(['weekly:2027-01-03']);
    expect(listKeys(wednesday)).toEqual(['weekly:2027-01-03']);
    expect(listKeys(wednesday, { plannedWeek: '2027-01-04' })).toEqual([]);
    expect(listKeys('2027-01-08T18:05:00Z')).toEqual([]);
    expect(listKeys(monday, { preferences: choose({ weeklyDay: null }) })).toEqual([]);
  });

  it('never moves the weekly reminder onto a day with a check-in of its own', () => {
    expect(listKeys('2027-01-05T18:05:00Z')).toEqual([]);
    const busier = choose({ inboxDay: 'monday', inboxTime: '18:00' });
    expect(listKeys('2027-01-04T18:05:00Z', { preferences: busier })).toEqual([]);
    const together = choose({ inboxDay: 'sunday' });
    expect(listKeys(SUNDAY, { preferences: together })).toEqual(['weekly:2027-01-03']);
  });

  it('asks about energy midweek, unless that has been answered today', () => {
    expect(listKeys(TUESDAY)).toEqual(['midweek:2027-01-05']);
    expect(listKeys('2027-01-07T19:05:00Z')).toEqual(['midweek:2027-01-07']);
    expect(listKeys('2027-01-06T19:05:00Z', { plannedWeek: '2027-01-04' })).toEqual([]);
    expect(listKeys(TUESDAY, { checkedInOn: '2027-01-05' })).toEqual([]);
  });

  it('mentions the inbox only when something has waited', () => {
    expect(listKeys(SATURDAY)).toEqual([]);
    expect(listKeys(SATURDAY, { oldestInboxAt: '2027-01-08T12:00:00Z' })).toEqual([]);
    expect(listKeys(SATURDAY, { oldestInboxAt: '2027-01-07T12:00:00Z' })).toEqual([
      'inbox:2027-01-09',
    ]);
  });

  it('gives up on one that is hours late', () => {
    expect(listKeys('2027-01-05T18:59:00Z')).toEqual([]);
    expect(listKeys('2027-01-05T21:59:00Z')).toHaveLength(1);
    expect(listKeys('2027-01-05T22:00:00Z')).toEqual([]);
  });

  it('keeps to local time when the clocks change', () => {
    const facts = { lastActiveAt: '2027-03-28T09:00:00.000Z' };
    expect(listKeys('2027-03-28T17:05:00Z', facts)).toEqual(['weekly:2027-03-28']);
    expect(listKeys('2027-03-28T16:55:00Z', facts)).toEqual([]);
  });

  it('stops during a break, and starts again afterwards', () => {
    const onBreak = choose({ pausedUntil: '2027-01-06' });
    expect(listKeys(TUESDAY, { preferences: onBreak })).toEqual([]);
    const finished = choose({ pausedUntil: '2027-01-05' });
    expect(listKeys(TUESDAY, { preferences: finished })).toHaveLength(1);
  });

  it('leaves a day kept for rest alone, apart from real deadlines', () => {
    const resting = choose({ restDays: ['tuesday'] });
    expect(listKeys(TUESDAY, { preferences: resting })).toEqual([]);
    const tasks = [{ ...TAX, dueDate: '2027-01-05' }];
    expect(listKeys(TUESDAY, { preferences: resting, tasks })).toEqual(['deadline:2027-01-05']);
  });

  it('waits until a commitment ends, and stays away from a full evening', () => {
    const plan = (startsAt: string, endsAt: string) => {
      const busy = [{ title: 'Dinner', startsAt, endsAt }];
      return { calendar: { kind: 'connected' as const, checkedAt: TUESDAY, busy } };
    };
    const dinner = plan('2027-01-05T18:30:00Z', '2027-01-05T20:00:00Z');
    expect(listKeys(TUESDAY, dinner)).toEqual([]);
    expect(listKeys('2027-01-05T20:05:00Z', dinner)).toEqual(['midweek:2027-01-05']);
    const party = plan('2027-01-05T19:20:00Z', '2027-01-05T23:00:00Z');
    expect(listKeys(TUESDAY, party)).toEqual([]);
  });
});

describe('someone who has been away', () => {
  const away = { lastActiveAt: '2026-12-15T12:00:00.000Z' };

  it('is invited back twice at most, in place of everything routine', () => {
    expect(listKeys('2026-12-22T19:05:00Z', away)).toEqual(['restart:2026-12-15:1']);
    expect(listKeys('2026-12-23T19:05:00Z', away)).toEqual(['restart:2026-12-15:1']);
    expect(listKeys(TUESDAY, away)).toEqual(['restart:2026-12-15:2']);
    expect(listKeys('2027-03-02T19:05:00Z', away)).toEqual(['restart:2026-12-15:2']);
  });

  it('is left alone if they would rather be, or have never started', () => {
    const alone = choose({ remindsWhenAway: false });
    expect(listKeys(TUESDAY, { ...away, preferences: alone })).toEqual([]);
    expect(listKeys(SUNDAY, { lastActiveAt: null })).toEqual(['weekly:2027-01-03']);
  });
});

const fillDays = (...days: string[]) => ({
  kind: 'connected' as const,
  checkedAt: TUESDAY,
  busy: days.map((day) => ({
    title: 'Away',
    startsAt: `${day}T00:00:00Z`,
    endsAt: `${day}T23:59:00Z`,
  })),
});

describe('real deadlines', () => {
  it('are mentioned at first notice, the day before and on the day', () => {
    const mentioned = ['05', '06', '07', '11', '12', '13', '14'].filter(
      (day) => listKeys(`2027-01-${day}T09:05:00Z`, { tasks: [TAX] }).length > 0,
    );
    expect(mentioned).toEqual(['06', '12', '13']);
  });

  it('are first mentioned earlier when days before them are full, and only once', () => {
    const tasks = [{ ...TAX, dueDate: '2027-01-20' }];
    const listMentioned = (calendar: ReminderFacts['calendar']) =>
      ['10', '11', '12', '13', '14'].filter(
        (day) => listKeys(`2027-01-${day}T09:05:00Z`, { tasks, calendar }).length > 0,
      );
    expect(listMentioned(NO_CALENDAR)).toEqual(['13']);
    expect(listMentioned(fillDays('2027-01-15', '2027-01-16'))).toEqual(['11']);
    expect(listMentioned(fillDays('2027-01-12', '2027-01-15'))).toEqual(['11']);
  });

  it('come through during a break or an absence, once a day however many there are', () => {
    const facts = {
      preferences: choose({ pausedUntil: '2027-02-01' }),
      lastActiveAt: '2026-10-01T12:00:00.000Z',
      tasks: [TAX, { ...TAX, id: 'other' }, { ...TAX, id: 'whenever', dueDate: null }],
    };
    expect(listKeys(DAY_BEFORE, facts)).toEqual(['deadline:2027-01-12']);
  });

  it('can be turned off, and stop once the task is done', () => {
    const off = choose({ remindsOfDeadlines: false });
    expect(listKeys(DAY_BEFORE, { preferences: off, tasks: [TAX] })).toEqual([]);
    const tasks = [{ ...TAX, status: 'completed' as const }];
    expect(listKeys(DAY_BEFORE, { tasks })).toEqual([]);
    expect(isWantedReminder('deadline', makeFacts(DAY_BEFORE, { tasks }))).toBe(false);
  });

  it('last until the end of the local day', () => {
    const [reminder] = listReminders(makeFacts(DAY_BEFORE, { tasks: [TAX] }));
    expect(reminder?.expiresAt.toISOString()).toBe('2027-01-13T00:00:00.000Z');
  });
});

describe('what a reminder says', () => {
  it.each(['weekly', 'midweek', 'inbox', 'restart'] as const)('is short for %s', (kind) => {
    const { title, body, url } = describeReminder(kind, makeFacts(DAY_BEFORE));
    expect(title.length).toBeLessThan(50);
    expect(body.length).toBeLessThan(80);
    expect(url).toMatch(/^\//);
  });

  it('keeps names off the lock screen unless asked', () => {
    const message = describeReminder('deadline', makeFacts(DAY_BEFORE, { tasks: [TAX] }));
    expect(JSON.stringify(message)).not.toContain('tax');
  });

  it.each([
    { dates: ['2027-01-13'], body: '“File tax return” is due tomorrow.' },
    { dates: ['2027-01-19'], body: '“File tax return” is due in 7 days.' },
    {
      dates: ['2027-01-13', '2027-01-12'],
      body: '“File tax return” is due today, and there’s 1 more to look at.',
    },
  ])('says “$body” when names are wanted', ({ dates, body }) => {
    const tasks = dates.map((dueDate) => ({ ...TAX, dueDate }));
    const facts = makeFacts(DAY_BEFORE, { tasks, preferences: choose({ showsNames: true }) });
    expect(describeReminder('deadline', facts).body).toBe(body);
  });
});

const DENTIST = makeTask('dentist', { title: 'Book the dentist', estimateMinutes: 10 });
const NAMED = choose({ showsNames: true });
const describeMidweek = (facts: Partial<ReminderFacts>) =>
  describeReminder('midweek', makeFacts(TUESDAY, facts));

describe('the midweek suggestion', () => {
  it('is one small thing, unnamed unless that is wanted', () => {
    expect(describeMidweek({ tasks: [DENTIST] })).toEqual({
      title: 'Got a little energy?',
      body: 'One small thing would take about 10 minutes. Resting is a fine answer too.',
      url: '/?suggest=dentist',
    });
    expect(describeMidweek({ tasks: [DENTIST], preferences: NAMED }).body).toBe(
      '“Book the dentist” would take about 10 minutes. Resting is a fine answer too.',
    );
  });

  it.each([
    { estimateMinutes: 1, text: 'would take about 1 minute.' },
    { estimateMinutes: null, text: 'might suit.' },
  ])('says it $text', ({ estimateMinutes, text }) => {
    const { body } = describeMidweek({ tasks: [{ ...DENTIST, estimateMinutes }] });
    expect(body).toStartWith(`One small thing ${text}`);
  });

  it('can be something that comes round again', () => {
    const responsibilities = [makeResponsibility('bins')];
    expect(describeMidweek({ responsibilities }).url).toBe('/?suggest=bins');
  });

  it('prefers what was planned for the week', () => {
    const plan = {
      week: '2027-01-04',
      mode: 'steady' as const,
      objectives: [{ id: 'letter', kind: 'task' as const }],
      reflection: '',
    };
    const tasks = [DENTIST, makeTask('letter')];
    expect(describeMidweek({ tasks, plan }).url).toBe('/?suggest=letter');
  });

  it('leaves out what is too much for low energy, and projects with no step', () => {
    const big = { ...DENTIST, estimateMinutes: 60 };
    const hard = { ...DENTIST, effort: 'high' as const };
    const message = describeMidweek({ tasks: [big, hard], projects: [makeProject('shed')] });
    expect(message.body).toStartWith('Let’s find one manageable thing.');
    expect(message.url).toBe('/');
  });
});

const findEnd = (instant: string, choices: Partial<Preferences> = {}) =>
  findQuietEnd(choose(choices), at(instant))?.toISOString();

describe('quiet hours', () => {
  it('run overnight', () => {
    expect(findEnd('2027-01-05T21:29:00Z')).toBeUndefined();
    expect(findEnd('2027-01-05T21:30:00Z')).toBe('2027-01-06T08:30:00.000Z');
    expect(findEnd('2027-01-06T03:00:00Z')).toBe('2027-01-06T08:30:00.000Z');
    expect(findEnd('2027-01-06T08:30:00Z')).toBeUndefined();
  });

  it('can be within a day, or not at all', () => {
    const day = { quietFrom: '09:00', quietUntil: '17:00' };
    expect(findEnd('2027-01-05T12:00:00Z', day)).toBe('2027-01-05T17:00:00.000Z');
    expect(findEnd('2027-01-05T08:00:00Z', day)).toBeUndefined();
    expect(findEnd(SUNDAY, { quietFrom: '09:00', quietUntil: '09:00' })).toBeUndefined();
  });
});
