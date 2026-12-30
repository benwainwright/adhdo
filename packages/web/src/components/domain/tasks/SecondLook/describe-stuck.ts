import type { StuckItem } from '@starter/core';

export const isAside = (item: StuckItem) =>
  item.kind === 'task' ? item.task.status === 'waiting' : item.project.status === 'paused';

export function describeStuck(item: StuckItem) {
  if (item.kind === 'project') {
    return isAside(item)
      ? 'This has been paused for a while, and that’s fine. Is it time to pick it up again?'
      : 'This hasn’t moved for a while, and that’s fine. Does it still matter?';
  }
  if (isAside(item)) {
    return 'You’ve been waiting on this for a while. Is there any news?';
  }
  return item.isPutOff
    ? 'This keeps getting put off, and that’s fine. What’s getting in the way?'
    : 'This has been here a while, and that’s fine. Does it still matter?';
}
