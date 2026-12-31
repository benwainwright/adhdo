import { HIGHEST_PROJECT_LIMIT, WEEKDAYS } from '@starter/core';
import type { Option } from '#src/components/core/SelectField.tsx';
import { NEVER } from './preferences-form-values.ts';

const FIRST_HOUR = 7;
const LAST_HOUR = 22;

export const TIMES: readonly Option[] = Array.from(
  { length: LAST_HOUR - FIRST_HOUR + 1 },
  (_hour, index) => String(FIRST_HOUR + index).padStart(2, '0'),
)
  .flatMap((hour) => [`${hour}:00`, `${hour}:30`])
  .map((time) => ({ value: time, label: time }));

export const DAYS: readonly Option[] = [
  { value: 'monday', label: 'Monday' },
  { value: 'tuesday', label: 'Tuesday' },
  { value: 'wednesday', label: 'Wednesday' },
  { value: 'thursday', label: 'Thursday' },
  { value: 'friday', label: 'Friday' },
  { value: 'saturday', label: 'Saturday' },
  { value: 'sunday', label: 'Sunday' },
  { value: NEVER, label: 'Never' },
];

export const PROJECT_LIMITS: readonly Option[] = Array.from(
  { length: HIGHEST_PROJECT_LIMIT },
  (_limit, index) => ({ value: String(index + 1), label: String(index + 1) }),
);

export const EVENINGS_OFF: readonly Option[] = Array.from(
  { length: WEEKDAYS.length + 1 },
  (_evening, count) => ({ value: String(count), label: count === 0 ? 'None' : String(count) }),
);

export const ABSENCES: readonly Option[] = [
  { value: '3', label: '3 days' },
  { value: '5', label: '5 days' },
  { value: '7', label: 'A week' },
  { value: '14', label: 'Two weeks' },
  { value: '30', label: 'A month' },
];
