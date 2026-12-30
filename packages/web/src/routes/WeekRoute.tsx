import { WeekPage } from '#src/pages/WeekPage.tsx';
import { useClock } from '#src/useClock.ts';
import { useWeekActions } from '#src/useWeekActions.ts';
import { useWeekData } from '#src/useWeekData.ts';

interface WeekRouteProperties {
  readonly inboxCount: number;
}

export function WeekRoute({ inboxCount }: WeekRouteProperties) {
  return (
    <WeekPage {...useWeekData()} {...useWeekActions()} clock={useClock()} inboxCount={inboxCount} />
  );
}
