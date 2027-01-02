import type { Weekday } from '@starter/core';
import type { Option } from '#src/components/core/SelectField.tsx';
import { formatList } from '#src/lib/format.ts';
import { isSameDays, MONDAY_FIRST, nameDay, WEEKEND, WORKING_DAYS } from '#src/lib/weekdays.ts';

export const CHOSEN_DAYS = 'chosen';

const PRESETS = [
  { value: 'any', label: 'Any day', days: [], text: '' },
  { value: 'weekdays', label: 'Weekdays only', days: WORKING_DAYS, text: 'weekdays only' },
  { value: 'weekends', label: 'Weekends only', days: WEEKEND, text: 'weekends only' },
];

export const DAY_OPTIONS: readonly Option[] = [
  ...PRESETS.map(({ value, label }) => ({ value, label })),
  { value: CHOSEN_DAYS, label: 'Days I choose' },
];

const findPreset = (allowed: readonly Weekday[]) =>
  PRESETS.find(({ days }) => isSameDays(days, allowed));

export const findDayChoice = (allowed: readonly Weekday[]) =>
  findPreset(allowed)?.value ?? CHOSEN_DAYS;

export const listAllowedDays = (choice: string, chosen: readonly Weekday[]) =>
  PRESETS.find(({ value }) => value === choice)?.days ?? chosen;

export const describeAllowedDays = (allowed: readonly Weekday[]) =>
  findPreset(allowed)?.text ??
  `only on ${formatList(MONDAY_FIRST.filter((day) => allowed.includes(day)).map((day) => nameDay(day)))}`;
