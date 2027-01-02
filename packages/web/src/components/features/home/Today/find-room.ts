import { findLocalDate, findMenuSize, type WeekRecord } from '@starter/core';
import type { FinishedItem, MenuMemory } from '#src/data/home/menu-memory.ts';

interface Day {
  readonly data: WeekRecord;
  readonly today: string;
  readonly timeZone: string;
}

const listStillToDo = ({ data: { tasks, responsibilities }, today }: Day) =>
  new Set([
    ...tasks.map(({ id }) => id),
    ...responsibilities.filter(({ lastDoneOn }) => lastDoneOn !== today).map(({ id }) => id),
  ]);

const listDoneToday = ({ data: { finished, responsibilities }, today, timeZone }: Day) => [
  ...finished.filter(
    ({ status, finishedAt }) =>
      status === 'completed' &&
      finishedAt !== null &&
      findLocalDate(new Date(finishedAt), timeZone) === today,
  ),
  ...responsibilities.filter(({ lastDoneOn }) => lastDoneOn === today),
];

function addMinutes(finished: readonly FinishedItem[]) {
  let total = 0;
  for (const { minutes } of finished) {
    total += minutes;
  }
  return total;
}

interface Progress {
  readonly memory: MenuMemory;
  readonly doneCount: number;
  readonly usual: number;
}

function findSettledTotal({ memory, doneCount, usual }: Progress) {
  const { total, askedFor, finished } = memory;
  const hasStarted = doneCount > 0 || finished.length > 0 || askedFor !== null;
  if (total === null || !hasStarted) {
    return;
  }
  return askedFor !== null || doneCount === 0 ? total : Math.min(total, doneCount + usual);
}

function findMost(progress: Progress) {
  const { memory, doneCount, usual } = progress;
  const left = (findSettledTotal(progress) ?? usual) - doneCount;
  return Math.max(memory.askedFor === null ? Math.min(left, usual) : left, 0);
}

interface RoomOptions extends Day {
  readonly memory: MenuMemory;
  readonly mode: Parameters<typeof findMenuSize>[0];
  readonly minutes: number | null;
  readonly isWornOut: boolean;
}

export function findRoom(options: RoomOptions) {
  const { memory, mode, minutes, isWornOut } = options;
  const stillToDo = listStillToDo(options);
  const finished = memory.finished.filter(({ id }) => !stillToDo.has(id));
  const done = new Set(
    [...listDoneToday(options), ...finished].map(({ id }) => id).filter((id) => !stillToDo.has(id)),
  );
  const usual = isWornOut ? 1 : findMenuSize(mode);
  const progress = { memory, doneCount: done.size, usual };
  const isStretched = memory.askedFor === memory.checkInId;
  const minutesLeft = minutes === null ? null : Math.max(minutes - addMinutes(finished), 0);
  return {
    doneCount: done.size,
    settledTotal: findSettledTotal(progress),
    most: findMost(progress),
    minutesTogether: isStretched ? null : minutesLeft,
  };
}
