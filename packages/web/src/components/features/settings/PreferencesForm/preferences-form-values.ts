import { preferences, type Preferences } from '@starter/core';

type DayName = 'weeklyDay' | 'firstMidweekDay' | 'secondMidweekDay' | 'inboxDay';
type NumberName = 'activeProjects' | 'daysAway' | 'eveningsOff';

export type PreferenceDetails = Omit<Preferences, 'pausedUntil'>;

export type PreferencesFormValues = Omit<PreferenceDetails, DayName | NumberName> &
  Readonly<Record<DayName | NumberName, string>>;

const formDetails = preferences.omit({ pausedUntil: true });

export const NEVER = '';

export const toPreferenceValues = (start: PreferenceDetails): PreferencesFormValues => ({
  ...start,
  activeProjects: String(start.activeProjects),
  daysAway: String(start.daysAway),
  eveningsOff: String(start.eveningsOff),
  weeklyDay: start.weeklyDay ?? NEVER,
  firstMidweekDay: start.firstMidweekDay ?? NEVER,
  secondMidweekDay: start.secondMidweekDay ?? NEVER,
  inboxDay: start.inboxDay ?? NEVER,
});

const readDay = (day: string) => (day === NEVER ? null : day);

export function parsePreferenceValues(
  values: PreferencesFormValues,
): PreferenceDetails | undefined {
  const details = formDetails.safeParse({
    ...values,
    activeProjects: Number(values.activeProjects),
    daysAway: Number(values.daysAway),
    eveningsOff: Number(values.eveningsOff),
    weeklyDay: readDay(values.weeklyDay),
    firstMidweekDay: readDay(values.firstMidweekDay),
    secondMidweekDay: readDay(values.secondMidweekDay),
    inboxDay: readDay(values.inboxDay),
  });
  return details.success ? details.data : undefined;
}

export const describePreferenceProblem = () => 'Choose when quiet hours start and end.';
