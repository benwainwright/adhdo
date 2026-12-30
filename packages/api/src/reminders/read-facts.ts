import type { Clock, ReminderFacts } from '@starter/core';
import type { CalendarSource } from '#src/calendar/calendar-provider.ts';
import { readCalendar } from '#src/calendar/read-calendar.ts';
import type { AppData } from '#src/data/app-data.ts';

export interface FactSources {
  readonly data: AppData;
  readonly calendar: CalendarSource | undefined;
  readonly clock: Clock;
}

export async function readFacts(
  { data, calendar: source, clock }: FactSources,
  ownerId: string,
): Promise<ReminderFacts> {
  const { preferences, engagement, checkIns, plans, inbox, tasks, calendars } = data;
  const [choices, lastActiveAt, checkIn, plan, items, open, calendar] = await Promise.all([
    preferences.findPreferences(ownerId),
    engagement.findLastActive(ownerId),
    checkIns.findLatest(ownerId),
    plans.findLatest(ownerId),
    inbox.listItems(ownerId),
    tasks.listOpen(ownerId),
    readCalendar({ calendars, source }, { ownerId, now: clock.now }),
  ]);
  return {
    clock,
    preferences: choices,
    lastActiveAt,
    checkedInOn: checkIn?.on ?? null,
    plannedWeek: plan?.week ?? null,
    oldestInboxAt: items.at(-1)?.createdAt ?? null,
    tasks: open,
    calendar,
  };
}
