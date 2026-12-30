import { NO_CALENDAR, type Clock, type ReminderFacts } from '@starter/core';
import type { AppData } from '#src/data/app-data.ts';

export async function readFacts(
  { preferences, engagement, checkIns, plans, inbox, tasks }: AppData,
  { ownerId, clock }: { ownerId: string; clock: Clock },
): Promise<ReminderFacts> {
  const [choices, lastActiveAt, checkIn, plan, items, open] = await Promise.all([
    preferences.findPreferences(ownerId),
    engagement.findLastActive(ownerId),
    checkIns.findLatest(ownerId),
    plans.findLatest(ownerId),
    inbox.listItems(ownerId),
    tasks.listOpen(ownerId),
  ]);
  return {
    clock,
    preferences: choices,
    lastActiveAt,
    checkedInOn: checkIn?.on ?? null,
    plannedWeek: plan?.week ?? null,
    oldestInboxAt: items.at(-1)?.createdAt ?? null,
    tasks: open,
    calendar: NO_CALENDAR,
  };
}
