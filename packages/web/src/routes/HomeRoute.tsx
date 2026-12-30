import type { CaptureProperties } from '#src/components/features/inbox/Capture/Capture.tsx';
import { HomePage } from '#src/pages/HomePage.tsx';
import { useClock } from '#src/useClock.ts';
import { useHomeActions } from '#src/useHomeActions.ts';
import { useHomeData } from '#src/useHomeData.ts';
import type { MenuSession } from '#src/useMenuSession.ts';

interface HomeRouteProperties {
  readonly capture: CaptureProperties;
  readonly session: MenuSession;
}

export function HomeRoute({ capture, session }: HomeRouteProperties) {
  const today = { ...useHomeData(), ...useHomeActions(), clock: useClock(), session };
  return <HomePage capture={capture} today={today} />;
}
