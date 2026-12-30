import {
  Capture,
  type CaptureProperties,
} from '#src/components/features/inbox/Capture/Capture.tsx';

interface HomePageProperties {
  readonly capture: CaptureProperties;
}

export function HomePage({ capture }: HomePageProperties) {
  return (
    <main>
      <h1>Home</h1>
      <Capture {...capture} />
    </main>
  );
}
