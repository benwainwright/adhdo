import type { InboxItem } from '@starter/core';
import { Inbox } from 'lucide-react';
import { ButtonRow } from '#src/components/core/ButtonRow/ButtonRow.tsx';
import { Empty } from '#src/components/core/Empty/Empty.tsx';
import { LoadStatus, type Loadable } from '#src/components/core/LoadStatus.tsx';
import { Notice, type NoticeProperties } from '#src/components/core/Notice/Notice.tsx';
import { Part } from '#src/components/core/Part/Part.tsx';
import { ShortList } from '#src/components/core/ShortList/ShortList.tsx';
import { InboxEntry } from './InboxEntry.tsx';
import { SIZES_EXPLAINED } from './task-sizes.ts';
import type { Sort } from './useInboxEntry.ts';
import { useInboxList } from './useInboxList.ts';

const FEW = 5;

interface SortingProperties {
  readonly items: readonly InboxItem[];
  readonly sort: Sort;
}

function Sorting({ items, sort }: SortingProperties) {
  const list = useInboxList(items, sort);
  if (items.length === 0) {
    return (
      <Empty icon={Inbox} text="Nothing here. Press + to add anything you don’t want to forget." />
    );
  }
  const toggle = {
    label: list.showsAll ? 'One at a time' : `See all ${String(items.length)}`,
    onPress: list.toggleAll,
  };
  const more = { label: 'Sort a few more', onPress: list.sortMore };
  const actions = [
    ...(list.isFinished ? [more] : []),
    ...(items.length > 1 || list.showsAll ? [toggle] : []),
  ];
  return (
    <>
      <p>
        {list.isFinished
          ? 'That’s plenty for now. The rest will keep.'
          : `Up to three at a time is plenty. ${SIZES_EXPLAINED}`}
      </p>
      <ShortList name="Inbox" items={list.shown} limit={FEW}>
        {(item) => <InboxEntry item={item} sort={list.sort} skip={list.skip} />}
      </ShortList>
      {actions.length > 0 && <ButtonRow look="quiet" name="How to sort" actions={actions} />}
    </>
  );
}

export interface InboxListProperties {
  readonly state: Loadable<readonly InboxItem[]>;
  readonly notice: NoticeProperties;
  readonly sort: Sort;
  readonly retry: () => void;
}

export function InboxList({ state, notice, sort, retry }: InboxListProperties) {
  return (
    <Part name="To sort">
      <Notice {...notice} />
      {state.kind === 'ready' ? (
        <Sorting items={state.data} sort={sort} />
      ) : (
        <LoadStatus kind={state.kind} what="your inbox" retry={retry} />
      )}
    </Part>
  );
}
