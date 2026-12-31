import { useResponsibilities } from '#src/data/responsibilities/useResponsibilities.ts';
import { useResponsibilityActions } from '#src/data/responsibilities/useResponsibilityActions.ts';
import { useClock } from '#src/hooks/useClock.ts';
import { ResponsibilitiesPage } from '#src/pages/ResponsibilitiesPage.tsx';

export function ResponsibilitiesRoute() {
  return (
    <ResponsibilitiesPage
      {...useResponsibilities()}
      {...useResponsibilityActions()}
      clock={useClock()}
    />
  );
}
