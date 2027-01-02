import { useEffect, useState } from 'react';
import {
  NOTHING_REMEMBERED,
  readMenuMemory,
  saveMenuMemory,
  type FinishedItem,
  type MenuMemory,
  type MenuMoment,
} from './menu-memory.ts';

type Shown = Pick<MenuMemory, 'ids'> & { readonly total: number };

function findMemory(memory: MenuMemory, { on, checkInId }: MenuMoment): MenuMemory {
  const { total, askedFor } = memory.on === on ? memory : NOTHING_REMEMBERED;
  return memory.on === on && memory.checkInId === checkInId
    ? memory
    : { ...NOTHING_REMEMBERED, on, checkInId, total, askedFor };
}

function rememberShown(memory: MenuMemory, { ids, total }: Shown) {
  const isSame = memory.total === total && memory.ids.join(' ') === ids.join(' ');
  return isSame ? memory : { ...memory, ids, total };
}

const addFinished = (memory: MenuMemory, item: FinishedItem) => ({
  ...memory,
  finished: [...memory.finished.filter(({ id }) => id !== item.id), item],
});

export function useMenuSession() {
  const [memory, setMemory] = useState(readMenuMemory);
  const [rejected, setRejected] = useState<readonly string[]>([]);

  useEffect(() => {
    saveMenuMemory(memory);
  }, [memory]);

  return {
    rejected,
    recall: (moment: MenuMoment) => findMemory(memory, moment),
    remember: (moment: MenuMoment, shown: Shown) => {
      setMemory((current) => rememberShown(findMemory(current, moment), shown));
    },
    finish: (moment: MenuMoment, item: FinishedItem) => {
      setMemory((current) => addFinished(findMemory(current, moment), item));
    },
    addMore: (moment: MenuMoment, total: number) => {
      setMemory((current) => ({
        ...findMemory(current, moment),
        total,
        askedFor: moment.checkInId,
      }));
    },
    reject: (id: string) => {
      setRejected((current) => [...current, id]);
    },
  };
}

export type MenuSession = ReturnType<typeof useMenuSession>;
