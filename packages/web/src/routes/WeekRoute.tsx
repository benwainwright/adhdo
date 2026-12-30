import { WeekPage } from '#src/pages/WeekPage.tsx';
import { useClock } from '#src/useClock.ts';
import { useFreeTime } from '#src/useFreeTime.ts';
import { useWeekActions } from '#src/useWeekActions.ts';
import { useWeekData } from '#src/useWeekData.ts';

interface WeekRouteProperties {
  readonly inboxCount: number;
  readonly isReturning: boolean;
}

export function WeekRoute({ inboxCount, isReturning }: WeekRouteProperties) {
  const { freeDays, thisWeek } = useFreeTime();
  return (
    <WeekPage
      {...useWeekData()}
      {...useWeekActions()}
      calendar={{ freeDays, commitments: thisWeek }}
      clock={useClock()}
      inboxCount={inboxCount}
      usualMode={isReturning ? 'recovery' : 'steady'}
    />
  );
}
