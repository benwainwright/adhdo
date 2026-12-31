import { useState } from 'react';
import type { Outcome } from '#src/data/useCommands.ts';

export function useAdding<Details>(add: (details: Details) => Promise<Outcome>) {
  const [isAdding, setIsAdding] = useState(false);
  const makeSwitch = (isOpen: boolean) => () => {
    setIsAdding(isOpen);
  };
  return {
    isAdding,
    open: makeSwitch(true),
    leave: makeSwitch(false),
    save: async (details: Details) => {
      if ((await add(details)) === 'saved') {
        setIsAdding(false);
      }
    },
  };
}
