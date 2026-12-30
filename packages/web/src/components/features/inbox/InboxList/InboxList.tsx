import type { InboxItem } from '@starter/core';
import { LoadStatus, type Loadable } from '#src/components/core/LoadStatus.tsx';
import { Notice, type NoticeProperties } from '#src/components/core/Notice/Notice.tsx';
import { ShortList } from '#src/components/core/ShortList/ShortList.tsx';
import { InboxEntry } from './InboxEntry.tsx';
import type { Sort } from './useInboxEntry.ts';
import { useInboxList } from './useInboxList.ts';

const FEW = 5;

export interface InboxListProperties {
  readonly state: Loadable<readonly InboxItem[]>;
  readonly notice: NoticeProperties;
  readonly sort: Sort;
  readonly retry: () => void;
}

export function InboxList({ state, notice, sort, retry }: InboxListProperties) {
  const { ordered, skip } = useInboxList(state.kind === 'ready' ? state.data : []);
  return (
    <section aria-labelledby="sort-heading">
      <h2 id="sort-heading">To sort</h2>
      <Notice {...notice} />
      {state.kind !== 'ready' && <LoadStatus kind={state.kind} what="your inbox" retry={retry} />}
      {state.kind === 'ready' && ordered.length === 0 && (
        <p>Nothing here. Add anything you don’t want to forget.</p>
      )}
      {ordered.length > 0 && <p>Sort as many or as few as you like. The rest will keep.</p>}
      <ShortList name="Inbox" items={ordered} limit={FEW}>
        {(item) => <InboxEntry item={item} sort={sort} skip={skip} />}
      </ShortList>
    </section>
  );
}
