import type { Clock, Task, TaskDetails } from '@starter/core';
import { Button } from '#src/components/core/Button.tsx';
import { LoadStatus, type Loadable } from '#src/components/core/LoadStatus.tsx';
import { Notice, type NoticeProperties } from '#src/components/core/Notice/Notice.tsx';
import type { TaskActions } from '#src/components/domain/tasks/TaskCard/useTaskCard.ts';
import { TaskForm } from '#src/components/domain/tasks/TaskForm/TaskForm.tsx';
import { BacklogGroup } from './BacklogGroup.tsx';
import { useTaskBacklog } from './useTaskBacklog.ts';

export interface TaskBacklogProperties {
  readonly state: Loadable<readonly Task[]>;
  readonly notice: NoticeProperties;
  readonly clock: Clock;
  readonly actions: TaskActions;
  readonly add: (details: TaskDetails) => Promise<'saved' | 'failed'>;
  readonly retry: () => void;
}

export function TaskBacklog({ state, notice, clock, actions, add, retry }: TaskBacklogProperties) {
  const tasks = state.kind === 'ready' ? state.data : [];
  const { groups, findParent, ...adding } = useTaskBacklog({ tasks, clock, add });
  const form = { name: 'New task', saveLabel: 'Save task', start: {} };
  return (
    <>
      {adding.isAdding ? (
        <TaskForm {...form} save={adding.save} close={adding.leave} />
      ) : (
        <Button label="New task" onPress={adding.open} />
      )}
      <Notice {...notice} />
      {state.kind !== 'ready' && <LoadStatus kind={state.kind} what="your tasks" retry={retry} />}
      {state.kind === 'ready' && groups.length === 0 && <p>No tasks at the moment.</p>}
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
