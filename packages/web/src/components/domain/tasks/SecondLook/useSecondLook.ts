import { listStuck, type Clock, type StuckItem, type Workload } from '@starter/core';
import { useState } from 'react';

export interface SecondLookOptions {
  readonly data: Workload;
  readonly clock: Clock;
  readonly most: number;
}

const listFirst = (stuck: readonly StuckItem[], most: number) =>
  stuck.slice(0, most).map(({ id }) => id);

export function useSecondLook({ data, clock, most }: SecondLookOptions) {
  const stuck = listStuck(data, clock);
  const [asked, setAsked] = useState(() => listFirst(stuck, most));
  const items = stuck.filter(({ id }) => asked.includes(id));
  return {
    items,
    hasMore: items.length === 0 && stuck.length > 0,
    showMore: () => {
      setAsked(listFirst(stuck, most));
    },
  };
}
