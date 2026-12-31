import type { InboxListProperties } from '#src/components/features/inbox/InboxList/InboxList.tsx';
import { useSorting } from '#src/data/inbox/useSorting.ts';
import { InboxPage } from '#src/pages/InboxPage.tsx';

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
