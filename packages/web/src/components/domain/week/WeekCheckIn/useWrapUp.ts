import { findLocalDate } from '@starter/core';
import { useState } from 'react';
import type { AnsweringOptions } from './list-progress-actions.ts';

export function useWrapUp({ check, clock, update }: AnsweringOptions) {
  const [chosen, setChosen] = useState<readonly string[]>([]);
  const { plan: previous, leftovers } = check;
  const carried = leftovers.map(({ id }) => id).filter((id) => chosen.includes(id));
  return {
    isChosen: (id: string) => chosen.includes(id),
    makeChoose: (id: string) => (isChosen: boolean) => {
      setChosen((current) => (isChosen ? [...current, id] : current.filter((each) => each !== id)));
    },
    finish: () => {
      const checkedOn = findLocalDate(clock.now, clock.timeZone);
      const done =
        carried.length === 0
          ? 'That’s the week. Nothing follows you out of it.'
          : 'That’s the week. We’ll start from those when you plan the next one.';
      void update({ ...previous, checkedOn, carried }, { previous, done });
    },
  };
}
