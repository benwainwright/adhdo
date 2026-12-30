import type { CaptureProperties } from '#src/components/features/inbox/Capture/Capture.tsx';
import { HomePage } from '#src/pages/HomePage.tsx';
import { useClock } from '#src/useClock.ts';
import { useFreeTime } from '#src/useFreeTime.ts';
import { useHomeActions } from '#src/useHomeActions.ts';
import { useHomeData } from '#src/useHomeData.ts';
import type { MenuSession } from '#src/useMenuSession.ts';
import { useSharedCapture } from '#src/useSharedCapture.ts';
import type { useWelcome } from '#src/useWelcome.ts';

interface HomeRouteProperties {
  readonly capture: CaptureProperties;
  readonly session: MenuSession;
  readonly welcome: ReturnType<typeof useWelcome>;
  readonly inboxCount: number;
}

export function HomeRoute({ capture, session, welcome, inboxCount }: HomeRouteProperties) {
  const { state, retry } = useHomeData();
  const freeTime = useFreeTime();
  const start = useSharedCapture();
  const clock = useClock();
  const today = {
    ...useHomeActions(),
    state: welcome.isPending ? { kind: 'loading' as const } : state,
    retry,
    clock,
    session,
    welcome,
    availability: freeTime.availability,
    commitments: freeTime.today,
    inboxCount,
  };
  return <HomePage capture={{ ...capture, start }} today={today} />;
}
