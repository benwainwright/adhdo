import { WEEKDAYS, type Weekday } from '@starter/core';

export const MONDAY_FIRST: readonly Weekday[] = [...WEEKDAYS.slice(1), ...WEEKDAYS.slice(0, 1)];

export const WORKING_DAYS: readonly Weekday[] = [
  'monday',
  'tuesday',
  'wednesday',
  'thursday',
  'friday',
];

export const WEEKEND: readonly Weekday[] = ['saturday', 'sunday'];

export const nameDay = (day: Weekday) => `${day.charAt(0).toUpperCase()}${day.slice(1)}`;

export const isSameDays = (days: readonly Weekday[], others: readonly Weekday[]) =>
  WEEKDAYS.every((day) => days.includes(day) === others.includes(day));
