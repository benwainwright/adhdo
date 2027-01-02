import type { Clock } from '@starter/core';
import { ShortList } from '#src/components/core/ShortList/ShortList.tsx';
import { TaskCard } from '#src/components/domain/tasks/TaskCard/TaskCard.tsx';
import type { TaskActions } from '#src/components/domain/tasks/TaskCard/useTaskCard.ts';
import type { useTaskBacklog } from './useTaskBacklog.ts';

type Backlog = ReturnType<typeof useTaskBacklog>;

interface BacklogGroupProperties {
  readonly group: Backlog['groups'][number];
  readonly describe: Backlog['describe'];
  readonly clock: Clock;
  readonly actions: TaskActions;
}

export function BacklogGroup({ group, describe, ...card }: BacklogGroupProperties) {
  const { name, tasks, limit } = group;
  return (
    <section aria-label={name}>
      <h2>{name}</h2>
      <ShortList name={name} items={tasks} limit={limit}>
        {(task) => <TaskCard {...card} {...describe(task)} task={task} />}
      </ShortList>
    </section>
  );
}
