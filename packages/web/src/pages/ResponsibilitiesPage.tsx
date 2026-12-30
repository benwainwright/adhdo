import {
  ResponsibilityList,
  type ResponsibilityListProperties,
} from '#src/components/features/responsibilities/ResponsibilityList/ResponsibilityList.tsx';

export function ResponsibilitiesPage(responsibilities: ResponsibilityListProperties) {
  return (
    <main>
      <h1>Responsibilities</h1>
      <p>Things that come round again. The gap counts from when you last did them.</p>
      <ResponsibilityList {...responsibilities} />
    </main>
  );
}
