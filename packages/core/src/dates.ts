import { z } from 'zod';

export const DEFAULT_TIME_ZONE = 'Europe/London';
export const localDate = z.iso.date();
export const localTime = z.string().regex(/^(?:[01]\d|2[0-3]):[0-5]\d$/);

export const WEEKDAYS = [
  'sunday',
  'monday',
  'tuesday',
  'wednesday',
  'thursday',
  'friday',
  'saturday',
] as const;
export type Weekday = (typeof WEEKDAYS)[number];

const DAY_MS = 86_400_000;

export const isWeekday = (date: string, weekday: Weekday | null) =>
  weekday !== null && WEEKDAYS.indexOf(weekday) === new Date(date).getUTCDay();

export interface Clock {
  readonly now: Date;
  readonly timeZone: string;
}

export interface LocalMoment {
  readonly date: string;
  readonly time: string;
}

function findParts(instant: Date, timeZone: string) {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(instant);
  return new Map(parts.map(({ type, value }) => [type, value]));
}

export function findLocalDate(instant: Date, timeZone: string) {
  const parts = findParts(instant, timeZone);
  return `${String(parts.get('year'))}-${String(parts.get('month'))}-${String(parts.get('day'))}`;
}

export function findLocalTime(instant: Date, timeZone: string) {
  const parts = findParts(instant, timeZone);
  return `${String(parts.get('hour'))}:${String(parts.get('minute'))}`;
}

export const addDays = (date: string, days: number) =>
  findLocalDate(new Date(Date.parse(date) + days * DAY_MS), 'UTC');

export const countDaysBetween = (from: string, to: string) =>
  Math.round((Date.parse(to) - Date.parse(from)) / DAY_MS);

const readAsUtc = ({ date, time }: LocalMoment) => Date.parse(`${date}T${time}:00Z`);

function findOffset(instant: number, timeZone: string) {
  const at = new Date(instant);
  const local = { date: findLocalDate(at, timeZone), time: findLocalTime(at, timeZone) };
  return readAsUtc(local) - instant;
}

export function findInstant(moment: LocalMoment, timeZone: string) {
  const wanted = readAsUtc(moment);
  const guess = wanted - findOffset(wanted, timeZone);
  return new Date(wanted - findOffset(guess, timeZone));
}
