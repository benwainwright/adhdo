import type { InboxListProperties } from '#src/components/features/inbox/InboxList/InboxList.tsx';
import { InboxPage } from '#src/pages/InboxPage.tsx';
import { useSorting } from '#src/useSorting.ts';

type InboxRouteProperties = Pick<InboxListProperties, 'state' | 'retry'>;

export function InboxRoute({ state, retry }: InboxRouteProperties) {
  const { notice, notes, retryNotes, sort } = useSorting();
  return (
    <InboxPage
      inbox={{ state, notice, sort, retry }}
      notes={{
        state: notes,
        retry: retryNotes,
        sort: (item, outcome) => void sort(item, outcome),
      }}
    />
  );
}
