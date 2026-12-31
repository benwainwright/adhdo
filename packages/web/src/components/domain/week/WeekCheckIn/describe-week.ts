import type { PlannedItem, WeekCheck } from '@starter/core';
import { formatList } from '#src/lib/format.ts';

const listTitles = (items: readonly PlannedItem[]) => formatList(items.map(({ title }) => title));

export function describeProgress({ moved, total, leftovers }: WeekCheck) {
  const left = leftovers.length === 0 ? '' : ` Still in it: ${listTitles(leftovers)}.`;
  if (moved.length === 0) {
    return `Nothing’s moved yet, and that’s all right.${left}`;
  }
  return moved.length === total
    ? `Everything you planned is done or moving.${left}`
    : `${String(moved.length)} of ${String(total)} are done or moving.${left}`;
}

export const describeOutcome = ({ moved }: WeekCheck) =>
  moved.length === 0
    ? 'It was a quiet one. That happens, and you’re not behind because of it.'
    : `You moved these along: ${listTitles(moved)}.`;
