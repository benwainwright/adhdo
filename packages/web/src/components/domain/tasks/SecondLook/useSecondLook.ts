import {
  listStuck,
  listStuckOrAside,
  type Clock,
  type StuckItem,
  type Workload,
} from '@starter/core';
import { useState } from 'react';

export interface SecondLookOptions {
  readonly data: Workload;
  readonly clock: Clock;
  readonly most: number;
  readonly includesAside?: boolean;
}

const listFirst = (stuck: readonly StuckItem[], most: number) =>
  stuck.slice(0, most).map(({ id }) => id);

export function useSecondLook({ data, clock, most, includesAside = false }: SecondLookOptions) {
  const stuck = includesAside ? listStuckOrAside(data, clock) : listStuck(data, clock);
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
