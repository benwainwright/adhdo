import { addDays, findLocalDate } from './dates.ts';
import type { Workload } from './suggestions.ts';
import type { Clock } from './tasks.ts';

const WEEK = 7;

interface Finished {
  readonly id: string;
  readonly title: string;
  readonly on: string;
}

type Finishable = Pick<Finished, 'id' | 'title'> & {
  readonly status: string;
  readonly finishedAt: string | null;
};

const listFinished = (items: readonly Finishable[], timeZone: string): Finished[] =>
  items.flatMap(({ id, title, status, finishedAt }) =>
    status === 'completed' && finishedAt !== null
      ? { id, title, on: findLocalDate(new Date(finishedAt), timeZone) }
      : [],
  );

export function listRecentlyFinished(
  { tasks, projects, responsibilities }: Omit<Workload, 'plan'>,
  { now, timeZone }: Clock,
): Finished[] {
  const start = addDays(findLocalDate(now, timeZone), -WEEK);
  return [
    ...listFinished(projects, timeZone),
    ...listFinished(tasks, timeZone),
    ...responsibilities.map(({ id, title, lastDoneOn }) => ({ id, title, on: lastDoneOn ?? '' })),
  ]
    .filter(({ on }) => on > start)
    .toSorted((first, second) => second.on.localeCompare(first.on));
}
