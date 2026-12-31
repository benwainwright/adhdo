import { z } from 'zod';
import { localDate } from '#src/dates.ts';
import { LONGEST_ESTIMATE } from '#src/work/tasks.ts';

export const ENERGIES = ['rest', 'low', 'medium', 'high'] as const;
export const CHECK_IN_KINDS = ['energy', 'weekly', 'midweek', 'inbox', 'restart'] as const;

export const newCheckIn = z.object({
  id: z.uuid(),
  kind: z.enum(CHECK_IN_KINDS).default('energy'),
  energy: z.enum(ENERGIES),
  minutes: z.int().min(1).max(LONGEST_ESTIMATE).nullable().default(null),
  on: localDate,
});
export type NewCheckIn = z.infer<typeof newCheckIn>;
export type Energy = NewCheckIn['energy'];

export const recentCheckIns = z.object({ checkIns: z.array(newCheckIn) });

export const latestCheckIn = z.object({ checkIn: newCheckIn.nullable() });
