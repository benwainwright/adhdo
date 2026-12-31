import type { Clock, ReminderFacts } from '@starter/core';
import type { CalendarSource } from '#src/calendar/calendar-provider.ts';
import { readCalendar } from '#src/calendar/read-calendar.ts';
import type { AppData } from '#src/data/app-data.ts';

export interface FactSources {
  readonly data: AppData;
  readonly calendar: CalendarSource | undefined;
  readonly clock: Clock;
}

async function readWorkload(data: AppData, ownerId: string) {
  const [tasks, finished, projects, responsibilities, plan] = await Promise.all([
    data.tasks.listOpen(ownerId),
    data.tasks.listFinished(ownerId),
    data.projects.listProjects(ownerId),
    data.responsibilities.listResponsibilities(ownerId),
    data.plans.findLatest(ownerId),
  ]);
  return { tasks, finished, projects, responsibilities, plan, plannedWeek: plan?.week ?? null };
}

export async function readFacts(
  { data, calendar: source, clock }: FactSources,
  ownerId: string,
): Promise<ReminderFacts> {
  const { preferences, engagement, checkIns, inbox, calendars } = data;
  const [workload, choices, lastActiveAt, checkIn, items, calendar] = await Promise.all([
    readWorkload(data, ownerId),
    preferences.findPreferences(ownerId),
    engagement.findLastActive(ownerId),
    checkIns.findLatest(ownerId),
    inbox.listItems(ownerId),
    readCalendar({ calendars, source }, { ownerId, now: clock.now }),
  ]);
  return {
    ...workload,
    clock,
    preferences: choices,
    lastActiveAt,
    checkedInOn: checkIn?.on ?? null,
    oldestInboxAt: items.at(-1)?.createdAt ?? null,
    calendar,
  };
}
