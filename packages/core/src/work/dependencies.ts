import { isOpenTask, type Task } from './tasks.ts';

type Linked = Pick<Task, 'id' | 'parentId' | 'dependsOn'>;

const nameStart = (id: string) => `start ${id}`;
const nameFinish = (id: string) => `finish ${id}`;

export function listBlockers(
  { dependsOn, parentId }: Pick<Task, 'dependsOn' | 'parentId'>,
  tasks: readonly Task[],
): readonly Task[] {
  const own = tasks.filter((task) => dependsOn.includes(task.id) && isOpenTask(task));
  const parent = tasks.find(({ id }) => id === parentId);
  return parent === undefined ? own : [...new Set([...own, ...listBlockers(parent, tasks)])];
}

export const isBlocked = (task: Task, tasks: readonly Task[]) =>
  listBlockers(task, tasks).length > 0;

function findReachable<Point>(
  start: readonly Point[],
  listNext: (point: Point) => readonly Point[],
): ReadonlySet<Point> {
  const reached = new Set(start);
  const next = [...reached].flatMap((point) => listNext(point));
  const added = next.filter((point) => !reached.has(point));
  return added.length === 0 ? reached : findReachable([...reached, ...added], listNext);
}

function listFirstBlockers(task: Task, tasks: readonly Task[]) {
  const listNext = (each: Task) => listBlockers(each, tasks);
  const reached = findReachable(listNext(task), listNext);
  return [...reached].filter((each) => !isBlocked(each, tasks));
}

export function listStartingPoints(task: Task, tasks: readonly Task[]) {
  const first = listFirstBlockers(task, tasks);
  return first.length === 0 ? [task] : first;
}

export function findHeldDeadline({ id }: Pick<Task, 'id'>, tasks: readonly Task[]) {
  const [soonest] = tasks
    .filter((task) => isOpenTask(task) && task.dueDate !== null)
    .filter((task) => listFirstBlockers(task, tasks).some((blocker) => blocker.id === id))
    .toSorted((first, second) => String(first.dueDate).localeCompare(String(second.dueDate)));
  return soonest;
}

function listNeeds(tasks: readonly Linked[]) {
  const needs = new Map<string, string[]>();
  for (const { id, parentId, dependsOn } of tasks) {
    const parentStart = parentId === null ? [] : [nameStart(parentId)];
    needs.set(nameStart(id), [...dependsOn.map((each) => nameFinish(each)), ...parentStart]);
    needs.set(nameFinish(id), [nameStart(id)]);
  }
  for (const { id, parentId } of tasks) {
    needs.get(nameFinish(parentId ?? ''))?.push(nameFinish(id));
  }
  return needs;
}

export interface Dependent {
  readonly id: string;
  readonly dependsOn: readonly string[];
}

export function isCircular({ id, dependsOn }: Dependent, tasks: readonly Linked[]) {
  const needs = listNeeds(tasks);
  const start = dependsOn.map((each) => nameFinish(each));
  return findReachable(start, (point) => needs.get(point) ?? []).has(nameStart(id));
}
