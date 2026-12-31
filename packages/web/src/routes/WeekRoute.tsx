import { useFreeTime } from '#src/data/calendar/useFreeTime.ts';
import { useWeekActions } from '#src/data/week/useWeekActions.ts';
import { useWeekData } from '#src/data/week/useWeekData.ts';
import { useClock } from '#src/hooks/useClock.ts';
import { WeekPage } from '#src/pages/WeekPage.tsx';

interface WeekRouteProperties {
  readonly inboxCount: number;
  readonly isReturning: boolean;
}

export function WeekRoute({ inboxCount, isReturning }: WeekRouteProperties) {
  const { isPending, room, thisWeek } = useFreeTime();
  const { state, retry } = useWeekData();
  return (
    <WeekPage
      {...useWeekActions()}
      state={isPending ? { kind: 'loading' } : state}
      retry={retry}
      calendar={{ room, commitments: thisWeek }}
      clock={useClock()}
      inboxCount={inboxCount}
      usualMode={isReturning ? 'recovery' : 'steady'}
    />
  );
}
