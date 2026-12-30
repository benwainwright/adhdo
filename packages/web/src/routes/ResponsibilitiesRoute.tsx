import { ResponsibilitiesPage } from '#src/pages/ResponsibilitiesPage.tsx';
import { useClock } from '#src/useClock.ts';
import { useResponsibilities } from '#src/useResponsibilities.ts';
import { useResponsibilityActions } from '#src/useResponsibilityActions.ts';

export function ResponsibilitiesRoute() {
  return (
    <ResponsibilitiesPage
      {...useResponsibilities()}
      {...useResponsibilityActions()}
      clock={useClock()}
    />
  );
}
