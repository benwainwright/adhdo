import type { BusyTime, Clock } from '@starter/core';
import { Part } from '#src/components/core/Part/Part.tsx';
import { Commitments } from '#src/components/domain/calendar/Commitments.tsx';

export interface WeekCalendarProperties {
  readonly freeDays: number | undefined;
  readonly commitments: readonly BusyTime[];
  readonly clock: Clock;
}

function describeFreeDays(freeDays: number) {
  if (freeDays === 0) {
    return 'The rest of this week looks full. A tiny plan, or none, is fine.';
  }
  return freeDays === 1
    ? 'One day up to Sunday still has some free time.'
    : `${String(freeDays)} days up to Sunday still have some free time.`;
}

export function WeekCalendar({ freeDays, commitments, clock }: WeekCalendarProperties) {
  return freeDays === undefined ? null : (
    <Part isFramed name="Your calendar">
      <p>{describeFreeDays(freeDays)}</p>
      <Commitments showsDay commitments={commitments} clock={clock} />
    </Part>
  );
}
