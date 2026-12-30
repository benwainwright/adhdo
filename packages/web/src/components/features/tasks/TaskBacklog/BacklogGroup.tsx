import type { Clock, Task } from '@starter/core';
import { ShortList } from '#src/components/core/ShortList/ShortList.tsx';
import { TaskCard } from '#src/components/domain/tasks/TaskCard/TaskCard.tsx';
import type { TaskActions } from '#src/components/domain/tasks/TaskCard/useTaskCard.ts';

const FEW = 10;

interface BacklogGroupProperties {
  readonly group: { readonly name: string; readonly tasks: readonly Task[] };
  readonly findParent: (task: Task) => Task | undefined;
  readonly clock: Clock;
  readonly actions: TaskActions;
}

export function BacklogGroup({ group, findParent, ...card }: BacklogGroupProperties) {
  const { name, tasks } = group;
  return (
    <section aria-label={name}>
      <h2>{name}</h2>
      <ShortList name={name} items={tasks} limit={FEW}>
        {(task) => <TaskCard {...card} task={task} parent={findParent(task)} />}
      </ShortList>
    </section>
  );
}
