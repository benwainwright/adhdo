import { z } from 'zod';
import { addDays, localDate } from '#src/dates.ts';
import { effort, estimateMinutes, title } from './tasks.ts';

export const RESPONSIBILITY_STATUSES = ['active', 'paused', 'archived'] as const;
export const LONGEST_INTERVAL = 730;

export const responsibilityDetails = z.object({
  title,
  intervalDays: z.int().min(1).max(LONGEST_INTERVAL),
  estimateMinutes,
  effort,
});
export type ResponsibilityDetails = z.infer<typeof responsibilityDetails>;

export const newResponsibility = responsibilityDetails.extend({
  id: z.uuid(),
  lastDoneOn: localDate.nullable().default(null),
});
export type NewResponsibility = z.infer<typeof newResponsibility>;

export const responsibility = newResponsibility.extend({
  status: z.enum(RESPONSIBILITY_STATUSES),
  deferredUntil: localDate.nullable(),
  createdAt: z.iso.datetime(),
});
export type Responsibility = z.infer<typeof responsibility>;

export const responsibilityList = z.object({ responsibilities: z.array(responsibility) });

export const responsibilityChange = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('pause') }),
  z.object({ kind: z.literal('resume') }),
  z.object({ kind: z.literal('archive') }),
  z.object({ kind: z.literal('defer'), until: localDate.nullable() }),
]);
export type ResponsibilityChange = z.infer<typeof responsibilityChange>;

export function describeResponsibilityState(change: ResponsibilityChange) {
  switch (change.kind) {
    case 'pause': {
      return { status: 'paused', deferredUntil: null } as const;
    }
    case 'resume': {
      return { status: 'active', deferredUntil: null } as const;
    }
    case 'archive': {
      return { status: 'archived', deferredUntil: null } as const;
    }
    case 'defer': {
      return { status: 'active', deferredUntil: change.until } as const;
    }
  }
}

export const completion = z.object({ on: localDate });
export type Completion = z.infer<typeof completion>;

export const findNextDate = ({
  lastDoneOn,
  intervalDays,
}: Pick<Responsibility, 'lastDoneOn' | 'intervalDays'>) =>
  lastDoneOn === null ? null : addDays(lastDoneOn, intervalDays);

export const findSkipDate = (
  { intervalDays }: Pick<Responsibility, 'intervalDays'>,
  today: string,
) => addDays(today, intervalDays);

export function isOpportunity(
  responsibility: Pick<Responsibility, 'lastDoneOn' | 'intervalDays' | 'status' | 'deferredUntil'>,
  today: string,
) {
  const { status, deferredUntil } = responsibility;
  const next = findNextDate(responsibility);
  return (
    status === 'active' &&
    (deferredUntil === null || deferredUntil <= today) &&
    (next === null || next <= today)
  );
}
