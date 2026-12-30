import { Today, type TodayProperties } from '#src/components/features/home/Today/Today.tsx';
import {
  Capture,
  type CaptureProperties,
} from '#src/components/features/inbox/Capture/Capture.tsx';

interface HomePageProperties {
  readonly capture: CaptureProperties;
  readonly today: TodayProperties;
}

export function HomePage({ capture, today }: HomePageProperties) {
  return (
    <main>
      <h1>Home</h1>
      <Capture {...capture} />
      <Today {...today} />
    </main>
  );
}
