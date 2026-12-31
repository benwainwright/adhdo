import type { Clock, Task, TaskDetails } from '@starter/core';
import { ListChecks } from 'lucide-react';
import { Empty } from '#src/components/core/Empty/Empty.tsx';
import { LoadStatus, type Loadable } from '#src/components/core/LoadStatus.tsx';
import { Notice, type NoticeProperties } from '#src/components/core/Notice/Notice.tsx';
import type { TaskActions } from '#src/components/domain/tasks/TaskCard/useTaskCard.ts';
import type { Outcome } from '#src/data/useCommands.ts';
import { BacklogGroup } from './BacklogGroup.tsx';
import { NewTask } from './NewTask.tsx';
import { useTaskBacklog } from './useTaskBacklog.ts';

export interface TaskBacklogProperties {
  readonly state: Loadable<readonly Task[]>;
  readonly notice: NoticeProperties;
  readonly clock: Clock;
  readonly actions: TaskActions;
  readonly add: (details: TaskDetails) => Promise<Outcome>;
  readonly retry: () => void;
}

export function TaskBacklog({ state, notice, clock, actions, add, retry }: TaskBacklogProperties) {
  const tasks = state.kind === 'ready' ? state.data : [];
  const { groups, findParent, ...adding } = useTaskBacklog({ tasks, clock, add });
  return (
    <>
      <NewTask {...adding} />
      <Notice {...notice} />
      {state.kind !== 'ready' && <LoadStatus kind={state.kind} what="your tasks" retry={retry} />}
      {state.kind === 'ready' && groups.length === 0 && (
        <Empty icon={ListChecks} text="No tasks at the moment." />
      )}
      {groups.map((group) => (
        <BacklogGroup
          key={group.name}
          group={group}
          findParent={findParent}
          clock={clock}
          actions={actions}
        />
      ))}
    </>
  );
}
