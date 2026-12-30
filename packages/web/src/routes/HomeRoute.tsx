import { HomePage } from '#src/pages/HomePage.tsx';
import { useClock } from '#src/useClock.ts';
import { useFreeTime } from '#src/useFreeTime.ts';
import { useHomeActions } from '#src/useHomeActions.ts';
import { useHomeData } from '#src/useHomeData.ts';
import type { MenuSession } from '#src/useMenuSession.ts';
import { useReminded } from '#src/useReminded.ts';
import type { useWelcome } from '#src/useWelcome.ts';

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
      inboxCount={inboxCount}
    />
  );
}
