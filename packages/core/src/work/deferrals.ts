import type { Task, TaskChange } from './tasks.ts';

export const DEFERRALS_BEFORE_ASKING = 3;

type Deferrals = Pick<Task, 'timesDeferred' | 'deferredUntil'>;

const isBringingBack = (change: TaskChange) =>
  change.kind === 'reopen' || (change.kind === 'defer' && change.until === null);

export function countDeferrals({ timesDeferred, deferredUntil }: Deferrals, change: TaskChange) {
  if (change.kind === 'keep') {
    return 0;
  }
  if (isBringingBack(change)) {
    return deferredUntil === null ? timesDeferred : Math.max(timesDeferred - 1, 0);
  }
  if (change.kind === 'defer') {
    return timesDeferred >= DEFERRALS_BEFORE_ASKING ? 1 : timesDeferred + 1;
  }
  return timesDeferred;
}
