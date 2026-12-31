import { useFreeTime } from '#src/data/calendar/useFreeTime.ts';
import { useHomeActions } from '#src/data/home/useHomeActions.ts';
import { useHomeData } from '#src/data/home/useHomeData.ts';
import type { MenuSession } from '#src/data/home/useMenuSession.ts';
import { useReminded } from '#src/data/home/useReminded.ts';
import type { useWelcome } from '#src/data/home/useWelcome.ts';
import { useClock } from '#src/hooks/useClock.ts';
import { HomePage } from '#src/pages/HomePage.tsx';

interface HomeRouteProperties {
  readonly session: MenuSession;
  readonly welcome: ReturnType<typeof useWelcome>;
  readonly inboxCount: number;
}

export function HomeRoute({ session, welcome, inboxCount }: HomeRouteProperties) {
  const { state, retry } = useHomeData();
  const freeTime = useFreeTime();
  return (
    <HomePage
      {...useHomeActions()}
      state={welcome.isPending ? { kind: 'loading' } : state}
      retry={retry}
      clock={useClock()}
      session={session}
      reminded={useReminded()}
      welcome={welcome}
      availability={freeTime.availability}
      commitments={freeTime.today}
      isLongDay={freeTime.isLongDay}
      inboxCount={inboxCount}
    />
  );
}
