import {
  ResponsibilityList,
  type ResponsibilityListProperties,
} from '#src/components/features/responsibilities/ResponsibilityList/ResponsibilityList.tsx';

export function ResponsibilitiesPage(responsibilities: ResponsibilityListProperties) {
  return (
    <main>
      <ResponsibilityList {...responsibilities} />
    </main>
  );
}
