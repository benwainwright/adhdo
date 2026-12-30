import { busyTime, NO_CALENDAR, type BusyTime, type CalendarStatus } from '@starter/core';
import { z } from 'zod';
import type {
  CalendarReading,
  CalendarsRepository,
  StoredCalendar,
} from '#src/data/calendars-repository.ts';
import type { CalendarSource } from './calendar-provider.ts';
import { makeEncrypted, readEncrypted } from './secret-box.ts';

interface Reader {
  readonly calendars: Pick<CalendarsRepository, 'findCalendar' | 'updateReading'>;
  readonly source: CalendarSource | undefined;
}

const FRESH_MS = 900_000;
const DISCONNECTED: CalendarStatus = { ...NO_CALENDAR, kind: 'disconnected' };

function readEvents(source: CalendarSource, calendar: StoredCalendar): BusyTime[] {
  const { ownerId, encryptedEvents } = calendar;
  const text =
    encryptedEvents === null
      ? undefined
      : readEncrypted({ secret: source.secret, ownerId }, encryptedEvents);
  return text === undefined ? [] : z.array(busyTime).parse(JSON.parse(text));
}

const isFresh = ({ checkedAt }: StoredCalendar, now: Date) =>
  checkedAt !== null && now.getTime() - checkedAt.getTime() < FRESH_MS;

async function fetchReading(
  { provider, secret }: CalendarSource,
  { ownerId, encryptedToken, now }: StoredCalendar & { readonly now: Date },
): Promise<CalendarReading | undefined> {
  const box = { secret, ownerId };
  const token = readEncrypted(box, encryptedToken);
  const answer =
    token === undefined ? { kind: 'refused' as const } : await provider.fetchEvents(token, now);
  switch (answer.kind) {
    case 'events': {
      return { encryptedEvents: makeEncrypted(box, JSON.stringify(answer.busy)), checkedAt: now };
    }
    case 'refused': {
      return { hasLapsed: true };
    }
    case 'failed': {
      return undefined;
    }
  }
}

export async function readCalendar(
  { calendars, source }: Reader,
  { ownerId, now }: { readonly ownerId: string; readonly now: Date },
): Promise<CalendarStatus> {
  if (!source) {
    return NO_CALENDAR;
  }
  const stored = await calendars.findCalendar(ownerId);
  if (!stored) {
    return DISCONNECTED;
  }
  const isSettled = stored.hasLapsed || isFresh(stored, now);
  const reading = isSettled ? undefined : await fetchReading(source, { ...stored, now });
  if (reading) {
    await calendars.updateReading(stored, reading);
  }
  const current = { ...stored, ...reading };
  return {
    kind: current.hasLapsed ? 'lapsed' : 'connected',
    checkedAt: current.checkedAt?.toISOString() ?? null,
    busy: readEvents(source, current),
  };
}
