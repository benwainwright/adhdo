import { describe, expect, it } from 'bun:test';
import {
  findWeekRoom,
  isLongDay,
  NO_CALENDAR,
  preferences,
  type BusyTime,
  type CalendarStatus,
  type Preferences,
} from '#src/index.ts';

const NOW = '2027-01-04T09:00:00.000Z';
const WHOLE_WEEK = [4, 5, 6, 7, 8, 9, 10].map((day) => `2027-01-${String(day).padStart(2, '0')}`);

const makeTuesdayMeeting = (from: string, until: string): BusyTime => ({
  title: 'Meeting',
  startsAt: `2027-01-05T${from}:00.000Z`,
  endsAt: `2027-01-05T${until}:00.000Z`,
});

const LONG_TUESDAY = [makeTuesdayMeeting('09:00', '12:00'), makeTuesdayMeeting('13:00', '15:00')];

const connect = (busy: BusyTime[] = [], checkedAt = NOW): CalendarStatus => ({
  kind: 'connected',
  checkedAt,
  busy,
});

const describeCircumstances = (calendar: CalendarStatus, choices: Partial<Preferences> = {}) => ({
  calendar,
  preferences: preferences.parse(choices),
  clock: { now: new Date(NOW), timeZone: 'Europe/London' },
});

describe('the room in a week', () => {
  it('leaves some evenings free, even when nothing is booked', () => {
    const circumstances = describeCircumstances(connect());
    expect(findWeekRoom(circumstances, [])).toEqual({
      knowledge: 'calendar',
      things: 5,
      openDays: WHOLE_WEEK,
      longDays: [],
      tiringDays: [],
      eveningsOff: 2,
    });
  });

  it('counts an evening after a long day as half of one', () => {
    const circumstances = describeCircumstances(connect(LONG_TUESDAY), { eveningsOff: 0 });
    const room = findWeekRoom(circumstances, ['tuesday', 'thursday']);
    expect(room).toMatchObject({
      things: 6,
      longDays: ['2027-01-05'],
      tiringDays: ['2027-01-07'],
    });
    expect(isLongDay(circumstances, '2027-01-05')).toBe(true);
    expect(isLongDay(circumstances, '2027-01-06')).toBe(false);
  });

  it('counts days for rest as evenings off', () => {
    const choices = { restDays: ['sunday' as const], eveningsOff: 2 };
    const circumstances = describeCircumstances(connect(), choices);
    expect(findWeekRoom(circumstances, [])).toMatchObject({
      things: 5,
      eveningsOff: 1,
    });
  });

  it('never goes below nothing', () => {
    const circumstances = describeCircumstances(connect(), { eveningsOff: 7 });
    expect(findWeekRoom(circumstances, ['monday']).things).toBe(0);
  });

  it.each([
    { knowledge: 'stale' as const, calendar: connect(LONG_TUESDAY, '2027-01-03T09:00:00.000Z') },
    { knowledge: 'stale' as const, calendar: { ...NO_CALENDAR, kind: 'lapsed' as const } },
    { knowledge: 'none' as const, calendar: NO_CALENDAR },
  ])('still keeps evenings free with a calendar that is $knowledge', ({ knowledge, calendar }) => {
    const circumstances = describeCircumstances(calendar, { eveningsOff: 5 });
    expect(findWeekRoom(circumstances, [])).toMatchObject({ knowledge, things: 2, longDays: [] });
  });
});
