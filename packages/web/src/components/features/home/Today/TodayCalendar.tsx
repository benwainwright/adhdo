import type { Availability, BusyTime, Clock } from '@starter/core';
import { Part } from '#src/components/core/Part/Part.tsx';
import { Commitments } from '#src/components/domain/calendar/Commitments.tsx';
import { formatMinutes } from '#src/lib/format.ts';

const HALF_HOUR = 30;
const NAME = 'Your calendar';

export interface TodayCalendarProperties {
  readonly availability: Availability;
  readonly commitments: readonly BusyTime[];
  readonly clock: Clock;
  readonly isLongDay?: boolean | undefined;
}

function describeFreeTime(minutes: number) {
  const rounded = Math.floor(minutes / HALF_HOUR) * HALF_HOUR;
  return `Around ${formatMinutes(rounded)} looks free.`;
}

export function TodayCalendar(properties: TodayCalendarProperties) {
  const { availability, commitments, clock, isLongDay } = properties;
  if (availability.kind === 'unknown') {
    return (
      <Part isFramed name={NAME}>
        <p>I couldn’t check your calendar, so I don’t know how free you are today.</p>
      </Part>
    );
  }
  const isFree = availability.kind === 'free';
  return isFree || commitments.length > 0 ? (
    <Part isFramed name={NAME}>
      {isFree && <p>{describeFreeTime(availability.minutes)}</p>}
      {isLongDay === true && (
        <p>It’s a long day. One small thing is plenty, and nothing at all is fine too.</p>
      )}
      <Commitments commitments={commitments} clock={clock} />
    </Part>
  ) : null;
}
