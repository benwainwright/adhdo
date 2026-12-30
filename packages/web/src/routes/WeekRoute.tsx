import { WeekPage } from '#src/pages/WeekPage.tsx';
import { useClock } from '#src/useClock.ts';
import { useWeekActions } from '#src/useWeekActions.ts';
import { useWeekData } from '#src/useWeekData.ts';

interface WeekRouteProperties {
  readonly inboxCount: number;
  readonly isReturning: boolean;
}

export function WeekRoute({ inboxCount, isReturning }: WeekRouteProperties) {
  return (
    <WeekPage
      {...useWeekData()}
      {...useWeekActions()}
      clock={useClock()}
      inboxCount={inboxCount}
      usualMode={isReturning ? 'recovery' : 'steady'}
    />
  );
}
