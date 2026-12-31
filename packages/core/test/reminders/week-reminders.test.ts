import { describe, expect, it } from 'bun:test';
import {
  describeReminder,
  isWantedReminder,
  NO_CALENDAR,
  preferences,
  type ReminderFacts,
} from '#src/index.ts';
import { makePlan, makeTask } from '#test/support/make-work.ts';

const THURSDAY = '2027-01-07T19:05:00Z';
const SATURDAY = '2027-01-09T11:05:00Z';
const SUNDAY = '2027-01-10T18:05:00Z';

const PLAN = makePlan({
  objectives: ['bins', 'letter', 'bank'].map((id) => ({ kind: 'task', id })),
});
const BINS = makeTask('bins', { status: 'completed', finishedAt: '2027-01-05T10:00:00.000Z' });
const LETTER = makeTask('letter', { title: 'Post the letter', estimateMinutes: 10 });

const makeFacts = (instant: string, facts: Partial<ReminderFacts> = {}): ReminderFacts => ({
  clock: { now: new Date(instant), timeZone: 'Europe/London' },
  preferences: preferences.parse({}),
  lastActiveAt: '2027-01-06T12:00:00.000Z',
  checkedInOn: null,
  plannedWeek: '2027-01-04',
  oldestInboxAt: null,
  tasks: [LETTER, makeTask('bank')],
  finished: [BINS],
  projects: [],
  responsibilities: [],
  plan: PLAN,
  calendar: NO_CALENDAR,
  ...facts,
});

describe('keeping up with the week', () => {
  it('asks how the week is going, instead of suggesting one more thing', () => {
    expect(describeReminder('midweek', makeFacts(THURSDAY))).toEqual({
      title: 'How’s the week going?',
      body: '1 of 3 done or moving. Keep it, make it smaller or add to it.',
      url: '/week',
    });
    const quiet = describeReminder('midweek', makeFacts(THURSDAY, { finished: [] }));
    expect(quiet.body).toBe('If it’s turned out fuller than you hoped, let’s make it smaller.');
  });

  it('goes back to one small thing once that is answered', () => {
    const plan = { ...PLAN, checkedOn: '2027-01-06' };
    const { url } = describeReminder('midweek', makeFacts(THURSDAY, { plan }));
    expect(url).toBe('/?suggest=letter');
  });

  it('looks back gently at the end of the week, even with an empty inbox', () => {
    expect(isWantedReminder('inbox', makeFacts(SATURDAY))).toBe(true);
    expect(describeReminder('inbox', makeFacts(SATURDAY))).toEqual({
      title: 'That’s nearly the week',
      body: 'You moved 1 thing along. Is there anything to carry on with?',
      url: '/week',
    });
    const quiet = describeReminder('inbox', makeFacts(SATURDAY, { finished: [] }));
    expect(quiet.body).toBe('A quiet one is fine. Is there anything to carry on with?');
    const answered = { plan: { ...PLAN, checkedOn: '2027-01-08' } };
    expect(isWantedReminder('inbox', makeFacts(SATURDAY, answered))).toBe(false);
  });

  it('starts the next plan from what was finished', () => {
    expect(describeReminder('weekly', makeFacts(SUNDAY)).body).toBe(
      'You finished 1 thing this week. Let’s see what fits next.',
    );
    const two = { finished: [BINS, { ...BINS, id: 'other' }] };
    expect(describeReminder('weekly', makeFacts(SUNDAY, two)).body).toStartWith(
      'You finished 2 things',
    );
  });
});

describe('inviting someone back', () => {
  const plan = null;

  it('offers one small thing, unnamed unless that is wanted', () => {
    expect(describeReminder('restart', makeFacts(THURSDAY, { plan }))).toEqual({
      title: 'There’s nothing to catch up on',
      body: 'One small thing would take about 10 minutes, if you’d like a way back in.',
      url: '/?suggest=letter',
    });
    const named = { plan, preferences: preferences.parse({ showsNames: true }) };
    expect(describeReminder('restart', makeFacts(THURSDAY, named)).body).toBe(
      '“Post the letter” would take about 10 minutes, if you’d like a way back in.',
    );
  });
});
