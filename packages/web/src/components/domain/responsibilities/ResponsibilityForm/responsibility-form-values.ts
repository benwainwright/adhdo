import { newResponsibility, type NewResponsibility, type Responsibility } from '@starter/core';

export interface ResponsibilityFormValues {
  readonly title: string;
  readonly interval: string;
  readonly estimate: string;
  readonly effort: string;
  readonly lastDoneOn: string;
}

const formDetails = newResponsibility.omit({ id: true });

export const toResponsibilityValues = (
  start: Partial<Responsibility>,
): ResponsibilityFormValues => ({
  title: start.title ?? '',
  interval: String(start.intervalDays ?? ''),
  estimate: String(start.estimateMinutes ?? ''),
  effort: start.effort ?? 'unknown',
  lastDoneOn: start.lastDoneOn ?? '',
});

export function parseResponsibilityValues({
  interval,
  estimate,
  lastDoneOn,
  ...rest
}: ResponsibilityFormValues): Omit<NewResponsibility, 'id'> | undefined {
  const details = formDetails.safeParse({
    ...rest,
    intervalDays: Number(interval),
    estimateMinutes: estimate === '' ? null : Number(estimate),
    lastDoneOn: lastDoneOn === '' ? null : lastDoneOn,
  });
  return details.success ? details.data : undefined;
}

export function describeResponsibilityProblem({ title, interval }: ResponsibilityFormValues) {
  if (title.trim() === '') {
    return 'Give it a title.';
  }
  return interval === ''
    ? 'Say roughly how many days to leave between times.'
    : 'Check the numbers. They need to be whole days, up to two years, and whole minutes, up to a day.';
}
