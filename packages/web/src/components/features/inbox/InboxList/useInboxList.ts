import type { InboxItem } from '@starter/core';
import { useState } from 'react';

export function useInboxList(items: readonly InboxItem[]) {
  const [skipped, setSkipped] = useState<readonly string[]>([]);
  const oldestFirst = items.toReversed();
  return {
    ordered: [
      ...oldestFirst.filter(({ id }) => !skipped.includes(id)),
      ...oldestFirst.filter(({ id }) => skipped.includes(id)),
    ],
    skip: ({ id }: InboxItem) => {
      setSkipped((current) => [...current, id]);
    },
  };
}
