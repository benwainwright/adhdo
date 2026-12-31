import { describeAvailability, listFullDays } from '#src/calendar/availability.ts';
import { findBusyEnd, type CalendarStatus } from '#src/calendar/calendar.ts';
import {
  addDays,
  countDaysBetween,
  findInstant,
  findLocalDate,
  isWeekday,
  type Clock,
} from '#src/dates.ts';
import { isReturning } from '#src/engagement.ts';
import { findPlanWeek } from '#src/planning/plans.ts';
import { findWeekCheck } from '#src/planning/week-check-in.ts';
import type { Preferences } from '#src/preferences.ts';
import type { Workload } from '#src/suggestions/suggestions.ts';
import { findNoticeDays, listDeadlines } from '#src/work/deadlines.ts';
import { isInboxWaiting } from '#src/work/inbox.ts';
import type { Task } from '#src/work/tasks.ts';

export const REMINDER_KINDS = ['weekly', 'midweek', 'inbox', 'restart', 'deadline'] as const;
export type ReminderKind = (typeof REMINDER_KINDS)[number];

export interface ReminderFacts extends Pick<Workload, 'projects' | 'responsibilities' | 'plan'> {
  readonly clock: Clock;
  readonly preferences: Preferences;
  readonly lastActiveAt: string | null;
  readonly checkedInOn: string | null;
  readonly plannedWeek: string | null;
  readonly oldestInboxAt: string | null;
  readonly tasks: readonly Task[];
  readonly finished: readonly Task[];
  readonly calendar: CalendarStatus;
}

export interface Reminder {
  readonly kind: ReminderKind;
  readonly key: string;
  readonly expiresAt: Date;
}

const ROUTINE_MS = 10_800_000;
const DAYS_TO_OFFER_WEEKLY = 4;
const ABSENCES_BEFORE_LAST_INVITATION = 3;

const findToday = ({ now, timeZone }: Clock) => findLocalDate(now, timeZone);

export const isPaused = ({ pausedUntil }: Pick<Preferences, 'pausedUntil'>, today: string) =>
  pausedUntil !== null && pausedUntil > today;

const isAway = ({ lastActiveAt, preferences: { daysAway }, clock }: ReminderFacts) =>
  isReturning({ lastActiveAt, daysAway }, clock);

const isUnavailable = (facts: ReminderFacts) =>
  findBusyEnd(facts.calendar.busy, facts.clock.now) !== undefined ||
  ['rest', 'busy'].includes(describeAvailability(facts).kind);

const countDaysSince = (instant: string, clock: Clock) =>
  countDaysBetween(findLocalDate(new Date(instant), clock.timeZone), findToday(clock));

export function listDeadlinesToMention(facts: ReminderFacts) {
  const fullDays = listFullDays(facts);
  const isTodayFull = fullDays.includes(findToday(facts.clock));
  return listDeadlines({ tasks: facts.tasks, fullDays }, facts.clock).filter(
    ({ task, daysLeft, usableDaysLeft }) =>
      daysLeft === 0 ||
      daysLeft === 1 ||
      (daysLeft > 1 && !isTodayFull && usableDaysLeft === findNoticeDays(task)),
  );
}

const isWeekEnding = (facts: ReminderFacts) =>
  findWeekCheck(facts, findToday(facts.clock))?.moment === 'wrap-up';

function isWantedRoutine(kind: 'weekly' | 'midweek' | 'inbox', facts: ReminderFacts) {
  const { checkedInOn, plannedWeek, oldestInboxAt, clock } = facts;
  switch (kind) {
    case 'weekly': {
      return plannedWeek !== findPlanWeek(findToday(clock));
    }
    case 'midweek': {
      return checkedInOn !== findToday(clock);
    }
    case 'inbox': {
      return isWeekEnding(facts) || isInboxWaiting(oldestInboxAt, clock);
    }
  }
}

export function isWantedReminder(kind: ReminderKind, facts: ReminderFacts) {
  const { preferences, clock } = facts;
  if (kind === 'deadline') {
    return preferences.remindsOfDeadlines && listDeadlinesToMention(facts).length > 0;
  }
  if (isPaused(preferences, findToday(clock)) || isUnavailable(facts)) {
    return false;
  }
  return kind === 'restart'
    ? preferences.remindsWhenAway && isAway(facts)
    : !isAway(facts) && isWantedRoutine(kind, facts);
}

function findRestartKey({ lastActiveAt, preferences, clock }: ReminderFacts) {
  if (lastActiveAt === null) {
    return 'restart';
  }
  const lastDay = findLocalDate(new Date(lastActiveAt), clock.timeZone);
  const daysBeforeLast = preferences.daysAway * ABSENCES_BEFORE_LAST_INVITATION;
  const isLast = countDaysSince(lastActiveAt, clock) >= daysBeforeLast;
  return `restart:${lastDay}:${isLast ? '2' : '1'}`;
}

function findWeeklyDate({ weeklyDay }: Preferences, today: string) {
  const recentDays = Array.from({ length: DAYS_TO_OFFER_WEEKLY }, (_day, ago) =>
    addDays(today, -ago),
  );
  return recentDays.find((date) => isWeekday(date, weeklyDay));
}

function listSchedule({ preferences: chosen, clock }: ReminderFacts) {
  const today = findToday(clock);
  const isMidweek =
    isWeekday(today, chosen.firstMidweekDay) || isWeekday(today, chosen.secondMidweekDay);
  const isInbox = isWeekday(today, chosen.inboxDay);
  const weeklyDate = findWeeklyDate(chosen, today);
  const isWeekly = weeklyDate === today || (weeklyDate !== undefined && !isMidweek && !isInbox);
  return [
    { kind: 'deadline', isDay: true, time: chosen.deadlineTime, date: today },
    { kind: 'restart', isDay: true, time: chosen.midweekTime, date: today },
    { kind: 'weekly', isDay: isWeekly, time: chosen.weeklyTime, date: weeklyDate },
    { kind: 'midweek', isDay: isMidweek, time: chosen.midweekTime, date: today },
    { kind: 'inbox', isDay: isInbox, time: chosen.inboxTime, date: today },
  ] as const;
}

export function listReminders(facts: ReminderFacts): Reminder[] {
  const { now, timeZone } = facts.clock;
  const date = findToday(facts.clock);
  const midnight = findInstant({ date: addDays(date, 1), time: '00:00' }, timeZone);
  return listSchedule(facts)
    .filter(({ isDay }) => isDay)
    .map(({ kind, time, date: firstOffered }) => {
      const startsAt = findInstant({ date, time }, timeZone);
      const routineEnd = new Date(startsAt.getTime() + ROUTINE_MS);
      const key = kind === 'restart' ? findRestartKey(facts) : `${kind}:${String(firstOffered)}`;
      return { kind, key, startsAt, expiresAt: kind === 'deadline' ? midnight : routineEnd };
    })
    .filter(({ startsAt, expiresAt }) => startsAt <= now && now < expiresAt)
    .filter(({ kind }) => isWantedReminder(kind, facts))
    .map(({ kind, key, expiresAt }) => ({ kind, key, expiresAt }));
}
