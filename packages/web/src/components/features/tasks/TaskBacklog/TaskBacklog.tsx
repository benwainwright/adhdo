import type { Clock, Task, TaskDetails } from '@starter/core';
import { Button } from '#src/components/core/Button.tsx';
import { LoadStatus, type Loadable } from '#src/components/core/LoadStatus.tsx';
import { Notice, type NoticeProperties } from '#src/components/core/Notice/Notice.tsx';
import { ShortList } from '#src/components/core/ShortList/ShortList.tsx';
import { TaskCard } from '#src/components/domain/tasks/TaskCard/TaskCard.tsx';
import type { TaskActions } from '#src/components/domain/tasks/TaskCard/useTaskCard.ts';
import { TaskForm } from '#src/components/domain/tasks/TaskForm/TaskForm.tsx';
import { useTaskBacklog } from './useTaskBacklog.ts';

const FEW = 10;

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
  const { groups, isAdding, open, leave, save } = useTaskBacklog({ tasks, clock, add });
  return (
    <>
      {isAdding ? (
        <TaskForm name="New task" saveLabel="Save task" start={{}} save={save} close={leave} />
      ) : (
        <Button label="New task" onPress={open} />
      )}
      <Notice {...notice} />
      {state.kind !== 'ready' && <LoadStatus kind={state.kind} what="your tasks" retry={retry} />}
      {state.kind === 'ready' && groups.length === 0 && <p>No tasks at the moment.</p>}
      {groups.map((group) => (
        <section key={group.name} aria-label={group.name}>
          <h2>{group.name}</h2>
          <ShortList name={group.name} items={group.tasks} limit={FEW}>
            {(task) => <TaskCard task={task} clock={clock} actions={actions} />}
          </ShortList>
        </section>
      ))}
    </>
  );
}
