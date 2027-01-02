import { addDays, isWeekday } from '#src/dates.ts';
import type { Task } from './tasks.ts';

type AllowedDays = Pick<Task, 'hopedFrom' | 'allowedDays'>;

interface Stretch {
  readonly first: string;
  readonly last: string;
}

const isAllowedOn = ({ allowedDays }: AllowedDays, date: string) =>
  allowedDays.length === 0 || allowedDays.some((day) => isWeekday(date, day));

const findAllowedDay = (task: AllowedDays, from: string): string =>
  isAllowedOn(task, from) ? from : findAllowedDay(task, addDays(from, 1));

export const findDayOpened = (task: AllowedDays) =>
  task.hopedFrom === null ? null : findAllowedDay(task, task.hopedFrom);

export function isOpenBetween(task: AllowedDays, { first, last }: Stretch) {
  const { hopedFrom } = task;
  const start = hopedFrom !== null && hopedFrom > first ? hopedFrom : first;
  return findAllowedDay(task, start) <= last;
}
