import { findLocalDate } from '@starter/core';
import { PageHeader } from '#src/components/core/PageHeader/PageHeader.tsx';
import { Today, type TodayProperties } from '#src/components/features/home/Today/Today.tsx';
import {
  Capture,
  type CaptureProperties,
} from '#src/components/features/inbox/Capture/Capture.tsx';
import { formatLongDay } from '#src/lib/format.ts';

interface HomePageProperties {
  readonly capture: CaptureProperties;
  readonly today: TodayProperties;
}

export function HomePage({ capture, today }: HomePageProperties) {
  const { now, timeZone } = today.clock;
  return (
    <main>
      <PageHeader title="Home" hint={formatLongDay(findLocalDate(now, timeZone))} />
      <Capture {...capture} />
      <Today {...today} />
    </main>
  );
}
