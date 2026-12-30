import type { CaptureProperties } from '#src/components/features/inbox/Capture/Capture.tsx';
import type { InboxListProperties } from '#src/components/features/inbox/InboxList/InboxList.tsx';
import { InboxPage } from '#src/pages/InboxPage.tsx';
import { useSorting } from '#src/useSorting.ts';

interface InboxRouteProperties extends Pick<InboxListProperties, 'state' | 'retry'> {
  readonly capture: CaptureProperties;
}

export function InboxRoute({ capture, state, retry }: InboxRouteProperties) {
  const { notice, notes, retryNotes, sort } = useSorting();
  return (
    <InboxPage
      capture={capture}
      inbox={{ state, notice, sort, retry }}
      notes={{
        state: notes,
        retry: retryNotes,
        sort: (item, outcome) => void sort(item, outcome),
      }}
    />
  );
}
