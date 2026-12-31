import { z } from 'zod';
import { localDate, localTime, WEEKDAYS } from './dates.ts';
import { DAYS_AWAY } from './engagement.ts';
import { MOST_ACTIVE_PROJECTS } from './work/projects.ts';

export const HIGHEST_PROJECT_LIMIT = 9;
export const LONGEST_ABSENCE = 60;
const SHORTEST_ABSENCE = 3;
const USUAL_EVENINGS_OFF = 2;

const weekday = z.enum(WEEKDAYS).nullable();

export const preferences = z.object({
  activeProjects: z.int().min(1).max(HIGHEST_PROJECT_LIMIT).default(MOST_ACTIVE_PROJECTS),
  daysAway: z.int().min(SHORTEST_ABSENCE).max(LONGEST_ABSENCE).default(DAYS_AWAY),
  weeklyDay: weekday.default('sunday'),
  weeklyTime: localTime.default('18:00'),
  firstMidweekDay: weekday.default('tuesday'),
  secondMidweekDay: weekday.default('thursday'),
  midweekTime: localTime.default('19:00'),
  inboxDay: weekday.default('saturday'),
  inboxTime: localTime.default('11:00'),
  remindsWhenAway: z.boolean().default(true),
  remindsOfDeadlines: z.boolean().default(true),
  deadlineTime: localTime.default('09:00'),
  showsNames: z.boolean().default(false),
  quietFrom: localTime.default('21:30'),
  quietUntil: localTime.default('08:30'),
  deadlinesIgnoreQuiet: z.boolean().default(false),
  restDays: z.array(z.enum(WEEKDAYS)).max(WEEKDAYS.length).default([]),
  eveningsOff: z.int().min(0).max(WEEKDAYS.length).default(USUAL_EVENINGS_OFF),
  eveningFrom: localTime.default('18:00'),
  weekendFrom: localTime.default('10:00'),
  freeUntil: localTime.default('21:30'),
  pausedUntil: localDate.nullable().default(null),
});
export type Preferences = z.infer<typeof preferences>;

export const USUAL_PREFERENCES = preferences.parse({});
