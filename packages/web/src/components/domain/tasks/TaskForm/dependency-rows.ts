import { isCircular, MOST_DEPENDENCIES, type Task } from '@starter/core';

const NOTHING = { value: '', label: 'Nothing' };

interface Dependencies {
  readonly taskId: string;
  readonly dependsOn: readonly string[];
  readonly tasks: readonly Task[];
}

function listValues({ dependsOn, tasks }: Dependencies, hasMore: boolean) {
  const chosen = dependsOn.filter((id) => tasks.some((task) => task.id === id));
  const hasRoom = hasMore && dependsOn.length < MOST_DEPENDENCIES;
  return hasRoom || chosen.length === 0 ? [...chosen, ''] : chosen;
}

export function listDependencyRows(given: Dependencies) {
  const { taskId, dependsOn, tasks } = given;
  const isOffered = ({ id }: Task) => !isCircular({ id: taskId, dependsOn: [id] }, tasks);
  const spare = new Set(
    tasks.filter((task) => !dependsOn.includes(task.id) && isOffered(task)).map(({ id }) => id),
  );
  return listValues(given, spare.size > 0).map((value, index) => ({
    value,
    label: index === 0 ? 'Only after' : `And after (${String(index + 1)})`,
    options: [
      NOTHING,
      ...tasks
        .filter(({ id }) => id === value || spare.has(id))
        .map(({ id, title }) => ({ value: id, label: title })),
    ],
  }));
}

export function updateDependency(
  dependsOn: readonly string[],
  { from, to }: { readonly from: string; readonly to: string },
) {
  return from === ''
    ? [...dependsOn, to]
    : dependsOn.map((id) => (id === from ? to : id)).filter((id) => id !== '');
}
