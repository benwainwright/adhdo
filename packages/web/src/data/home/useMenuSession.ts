import { useEffect, useState } from 'react';
import {
  NOTHING_REMEMBERED,
  readMenuMemory,
  saveMenuMemory,
  type FinishedItem,
  type MenuMemory,
} from './menu-memory.ts';

const findMemory = (memory: MenuMemory, checkInId: string) =>
  memory.checkInId === checkInId ? memory : { ...NOTHING_REMEMBERED, checkInId };

function rememberShown(
  memory: MenuMemory,
  { checkInId, ids }: Pick<MenuMemory, 'checkInId' | 'ids'>,
) {
  const isSame = memory.checkInId === checkInId && memory.ids.join(' ') === ids.join(' ');
  return isSame ? memory : { ...findMemory(memory, checkInId), ids };
}

function addFinished(memory: MenuMemory, item: FinishedItem) {
  const { ids, size, finished } = memory;
  return {
    ...memory,
    size: finished.length === 0 ? ids.length : size,
    finished: [...finished.filter(({ id }) => id !== item.id), item],
  };
}

export function useMenuSession() {
  const [memory, setMemory] = useState(readMenuMemory);
  const [rejected, setRejected] = useState<readonly string[]>([]);

  useEffect(() => {
    saveMenuMemory(memory);
  }, [memory]);

  return {
    rejected,
    recall: (checkInId: string) => findMemory(memory, checkInId),
    remember: (checkInId: string, ids: readonly string[]) => {
      setMemory((current) => rememberShown(current, { checkInId, ids }));
    },
    finish: (checkInId: string, item: FinishedItem) => {
      setMemory((current) => addFinished(findMemory(current, checkInId), item));
    },
    refresh: (checkInId: string) => {
      setMemory((current) => ({ ...findMemory(current, checkInId), finished: [] }));
    },
    reject: (id: string) => {
      setRejected((current) => [...current, id]);
    },
  };
}

export type MenuSession = ReturnType<typeof useMenuSession>;
