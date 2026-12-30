import type { InboxItem, InboxOutcome } from '@starter/core';
import { useState } from 'react';
import type { Sort } from './useInboxEntry.ts';

const MOST_AT_ONCE = 3;

const NEW_ROUND: { readonly sorted: readonly string[]; readonly skipped: readonly string[] } = {
  sorted: [],
  skipped: [],
};

const withId = (ids: readonly string[], id: string) => [...ids.filter((other) => other !== id), id];

function sortSkippedLast(items: readonly InboxItem[], skipped: readonly string[]) {
  const oldestFirst = items.toReversed();
  return [
    ...oldestFirst.filter(({ id }) => !skipped.includes(id)),
    ...oldestFirst.filter(({ id }) => skipped.includes(id)),
  ];
}

function findNext(ordered: readonly InboxItem[], { sorted, skipped }: typeof NEW_ROUND) {
  const gone = sorted.filter((id) => ordered.every((item) => item.id !== id));
  const left = ordered.filter(({ id }) => !skipped.includes(id));
  return gone.length + skipped.length < MOST_AT_ONCE ? left.slice(0, 1) : [];
}

export function useInboxList(items: readonly InboxItem[], sort: Sort) {
  const [round, setRound] = useState(NEW_ROUND);
  const [skipped, setSkipped] = useState<readonly string[]>([]);
  const [showsAll, setShowsAll] = useState(false);
  const ordered = sortSkippedLast(items, skipped);
  const shown = showsAll ? ordered : findNext(ordered, round);
  return {
    shown,
    showsAll,
    isFinished: shown.length === 0 && items.length > 0,
    sort: (item: InboxItem, outcome: InboxOutcome) => {
      setRound((current) => ({ ...current, sorted: withId(current.sorted, item.id) }));
      return sort(item, outcome);
    },
    skip: ({ id }: InboxItem) => {
      setRound((current) => ({ ...current, skipped: withId(current.skipped, id) }));
      setSkipped((current) => withId(current, id));
    },
    sortMore: () => {
      setRound(NEW_ROUND);
    },
    toggleAll: () => {
      setRound(NEW_ROUND);
      setShowsAll((current) => !current);
    },
  };
}
