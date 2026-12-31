import { findMenuSize, type Workload } from '@starter/core';
import type { FinishedItem, MenuMemory } from '#src/data/home/menu-memory.ts';

const listStillToDo = ({ tasks, responsibilities }: Workload, today: string) =>
  new Set([
    ...tasks.map(({ id }) => id),
    ...responsibilities.filter(({ lastDoneOn }) => lastDoneOn !== today).map(({ id }) => id),
  ]);

function addMinutes(finished: readonly FinishedItem[]) {
  let total = 0;
  for (const { minutes } of finished) {
    total += minutes;
  }
  return total;
}

interface RoomOptions {
  readonly memory: MenuMemory;
  readonly data: Workload;
  readonly today: string;
  readonly mode: Parameters<typeof findMenuSize>[0];
  readonly minutes: number | null;
}

export function findRoom({ memory, data, today, mode, minutes }: RoomOptions) {
  const stillToDo = listStillToDo(data, today);
  const finished = memory.finished.filter(({ id }) => !stillToDo.has(id));
  const hasFinished = finished.length > 0;
  return {
    hasFinished,
    most: hasFinished ? memory.size - finished.length : findMenuSize(mode),
    minutes: minutes === null ? null : Math.max(minutes - addMinutes(finished), 0),
  };
}
