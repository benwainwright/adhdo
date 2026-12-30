import type { InboxItem } from '@starter/core';
import { Inbox } from 'lucide-react';
import { Empty } from '#src/components/core/Empty/Empty.tsx';
import { LoadStatus, type Loadable } from '#src/components/core/LoadStatus.tsx';
import { Notice, type NoticeProperties } from '#src/components/core/Notice/Notice.tsx';
import { Part } from '#src/components/core/Part/Part.tsx';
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
    <Part name="To sort">
      <Notice {...notice} />
      {state.kind !== 'ready' && <LoadStatus kind={state.kind} what="your inbox" retry={retry} />}
      {state.kind === 'ready' && ordered.length === 0 && (
        <Empty icon={Inbox} text="Nothing here. Add anything you don’t want to forget." />
      )}
      {ordered.length > 0 && <p>Sort as many or as few as you like. The rest will keep.</p>}
      <ShortList name="Inbox" items={ordered} limit={FEW}>
        {(item) => <InboxEntry item={item} sort={sort} skip={skip} />}
      </ShortList>
    </Part>
  );
}
