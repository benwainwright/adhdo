import { findLocalDate } from '@starter/core';
import { PageHeader } from '#src/components/core/PageHeader/PageHeader.tsx';
import { Today, type TodayProperties } from '#src/components/features/home/Today/Today.tsx';
import { formatLongDay } from '#src/lib/format.ts';

export function HomePage(today: TodayProperties) {
  const { now, timeZone } = today.clock;
  return (
    <main>
      <PageHeader title="Home" hint={formatLongDay(findLocalDate(now, timeZone))} />
      <Today {...today} />
    </main>
  );
}
