import { describe, expect, it } from 'bun:test';
import {
  describeAvailability,
  findBusyEnd,
  findWeekRoom,
  listFullDays,
  preferences,
  type CalendarStatus,
  type Preferences,
} from '#src/index.ts';

const TUESDAY = '2027-01-05T18:30:00.000Z';
const SATURDAY = '2027-01-09T10:00:00.000Z';

const makeCalendar = (
  busy: readonly (readonly [string, string])[],
  checkedAt = TUESDAY,
): CalendarStatus => ({
  kind: 'connected',
  checkedAt,
  busy: busy.map(([startsAt, endsAt]) => ({ title: 'Dinner', startsAt, endsAt })),
});

const describeWith =
  (choices: Partial<Preferences>) => (instant: string, calendar: CalendarStatus) =>
    describeAvailability({
      calendar,
      preferences: preferences.parse(choices),
      clock: { now: new Date(instant), timeZone: 'Europe/London' },
    });
const describeAt = describeWith({});

const DISCONNECTED: CalendarStatus = { kind: 'disconnected', checkedAt: null, busy: [] };
const LAPSED: CalendarStatus = { kind: 'lapsed', checkedAt: TUESDAY, busy: [] };

const lookAhead = (choices: Partial<Preferences>, calendar: CalendarStatus) => {
  const clock = { now: new Date(TUESDAY), timeZone: 'Europe/London' };
  const circumstances = { calendar, preferences: preferences.parse(choices), clock };
  const { knowledge, openDays } = findWeekRoom(circumstances, []);
  const free = knowledge === 'calendar' ? openDays.length : undefined;
  return { full: listFullDays(circumstances), free };
};

describe('the days ahead', () => {
  const calendar = makeCalendar([
    ['2027-01-05T18:00:00.000Z', '2027-01-05T18:30:00.000Z'],
    ['2027-01-07T00:00:00.000Z', '2027-01-08T00:00:00.000Z'],
    ['2027-01-08T18:00:00.000Z', '2027-01-08T21:15:00.000Z'],
  ]);

  it('are full when nothing is left of them, and free ones are counted to Sunday', () => {
    expect(lookAhead({}, calendar)).toEqual({ full: ['2027-01-07', '2027-01-08'], free: 4 });
  });

  it('leave out days for rest, with or without a calendar', () => {
    const full = ['2027-01-10', '2027-01-17', '2027-01-24', '2027-01-31'];
    expect(lookAhead({ restDays: ['sunday'] }, DISCONNECTED)).toEqual({ full, free: undefined });
    expect(lookAhead({ restDays: ['sunday'] }, calendar).free).toBe(3);
  });

  it('are never called full just because someone has no usual free time', () => {
    const choices = { eveningFrom: '22:00', weekendFrom: '22:00' };
    expect(lookAhead(choices, calendar)).toEqual({ full: [], free: 0 });
  });

  it('are not counted when the calendar can’t be trusted', () => {
    expect(lookAhead({}, LAPSED)).toEqual({ full: [], free: undefined });
  });
});

describe('time that has been kept for rest', () => {
  it('is protected whatever the calendar says', () => {
    const describeResting = describeWith({ restDays: ['tuesday'] });
    expect(describeResting(TUESDAY, DISCONNECTED)).toEqual({ kind: 'rest' });
    expect(describeResting(TUESDAY, makeCalendar([]))).toEqual({ kind: 'rest' });
    expect(describeResting(SATURDAY, DISCONNECTED)).toEqual({ kind: 'unasked' });
  });
});

describe('an evening in the calendar', () => {
  it('is free between commitments, counting overlaps once', () => {
    const calendar = makeCalendar([
      ['2027-01-05T19:00:00.000Z', '2027-01-05T20:00:00.000Z'],
      ['2027-01-05T19:30:00.000Z', '2027-01-05T20:30:00.000Z'],
      ['2027-01-05T19:45:00.000Z', '2027-01-05T20:00:00.000Z'],
    ]);
    expect(describeAt(TUESDAY, calendar)).toEqual({ kind: 'free', minutes: 90 });
  });

  it('is busy when less than half an hour is left, or something lasts all day', () => {
    const late = makeCalendar([['2027-01-05T18:45:00.000Z', '2027-01-05T21:30:00.000Z']]);
    expect(describeAt(TUESDAY, late)).toEqual({ kind: 'busy' });
    const allDay = makeCalendar([['2027-01-05T00:00:00.000Z', '2027-01-06T00:00:00.000Z']]);
    expect(describeAt(TUESDAY, allDay)).toEqual({ kind: 'busy' });
  });

  it('ignores other days, and starts earlier at weekends', () => {
    const other = makeCalendar([['2027-01-04T18:00:00.000Z', '2027-01-04T21:00:00.000Z']]);
    expect(describeAt(TUESDAY, other)).toEqual({ kind: 'free', minutes: 180 });
    const weekend = makeCalendar([], SATURDAY);
    expect(describeAt(SATURDAY, weekend)).toEqual({ kind: 'free', minutes: 690 });
  });

  it('counts from when the evening starts, in local time', () => {
    const summer = '2027-07-06T12:00:00.000Z';
    const calendar = makeCalendar(
      [['2027-07-06T17:00:00.000Z', '2027-07-06T18:00:00.000Z']],
      summer,
    );
    expect(describeAt(summer, calendar)).toEqual({ kind: 'free', minutes: 150 });
  });

  it('makes no claim about a day whose free time is over', () => {
    const late = '2027-01-05T22:00:00.000Z';
    expect(describeAt(late, makeCalendar([], late))).toEqual({ kind: 'unasked' });
  });
});

describe('a calendar that can’t be trusted', () => {
  it('is unknown rather than free', () => {
    expect(describeAt(TUESDAY, LAPSED)).toEqual({ kind: 'unknown' });
    const old = makeCalendar([], '2027-01-05T12:00:00.000Z');
    expect(describeAt(TUESDAY, old)).toEqual({ kind: 'unknown' });
    expect(describeAt(TUESDAY, { ...old, checkedAt: null })).toEqual({ kind: 'unknown' });
  });
});

describe('the end of a commitment', () => {
  it('follows events that run into each other', () => {
    const { busy } = makeCalendar([
      ['2027-01-05T18:55:00.000Z', '2027-01-05T19:30:00.000Z'],
      ['2027-01-05T18:00:00.000Z', '2027-01-05T19:00:00.000Z'],
      ['2027-01-05T20:00:00.000Z', '2027-01-05T21:00:00.000Z'],
    ]);
    expect(findBusyEnd(busy, new Date(TUESDAY))?.toISOString()).toBe('2027-01-05T19:30:00.000Z');
    expect(findBusyEnd(busy, new Date('2027-01-05T19:30:00Z'))).toBeUndefined();
  });
});
