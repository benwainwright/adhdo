import { describeAvailability, NO_CALENDAR } from '@starter/core';
import type { CaptureProperties } from '#src/components/features/inbox/Capture/Capture.tsx';
import { HomePage } from '#src/pages/HomePage.tsx';
import { useClock } from '#src/useClock.ts';
import { useHomeActions } from '#src/useHomeActions.ts';
import { useHomeData } from '#src/useHomeData.ts';
import type { MenuSession } from '#src/useMenuSession.ts';
import { usePreferences } from '#src/usePreferences.ts';
import type { useWelcome } from '#src/useWelcome.ts';

interface HomeRouteProperties {
  readonly capture: CaptureProperties;
  readonly session: MenuSession;
  readonly welcome: ReturnType<typeof useWelcome>;
}

export function HomeRoute({ capture, session, welcome }: HomeRouteProperties) {
  const { state, retry } = useHomeData();
  const { choices } = usePreferences();
  const clock = useClock();
  const today = {
    ...useHomeActions(),
    state: welcome.isPending ? { kind: 'loading' as const } : state,
    retry,
    clock,
    session,
    welcome,
    availability: describeAvailability({ preferences: choices, calendar: NO_CALENDAR, clock }),
  };
  return <HomePage capture={capture} today={today} />;
}
