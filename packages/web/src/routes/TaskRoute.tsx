import type { TaskDetails } from '@starter/core';
import { useLocation, useParams } from 'react-router';
import { useTasks } from '#src/data/tasks/useTasks.ts';
import type { DetailsActions } from '#src/data/useDetailsActions.ts';
import { useLeavePage } from '#src/hooks/useLeavePage.ts';
import { parseTaskDraft } from '#src/lib/drafts.ts';
import { TaskPage } from '#src/pages/TaskPage.tsx';
import { findStart, listLoaded, saveIfFound } from './find-start.ts';

interface TaskRouteProperties {
  readonly actions: DetailsActions;
}

export function NewTaskRoute({ actions }: TaskRouteProperties) {
  const { inboxId, ...start } = parseTaskDraft(useLocation().state);
  const { state } = useTasks();
  const { leave, leaveOnceSaved } = useLeavePage(inboxId === undefined ? '/tasks' : '/inbox');
  const save = (details: TaskDetails) =>
    inboxId === undefined
      ? actions.tasks.add(details)
      : actions.sort(
          { id: inboxId },
          { kind: 'task', task: { ...details, id: crypto.randomUUID() } },
        );
  return (
    <TaskPage
      heading="New task"
      saveLabel="Save task"
      state={{ kind: 'ready', data: start }}
      tasks={listLoaded(state)}
      save={(details) => leaveOnceSaved(save(details))}
      close={leave}
      retry={leave}
    />
  );
}

export function EditTaskRoute({ actions }: TaskRouteProperties) {
  const { id } = useParams();
  const { title } = parseTaskDraft(useLocation().state);
  const { state, retry } = useTasks();
  const { leave, leaveOnceSaved } = useLeavePage('/tasks');
  const { found, start } = findStart(state, { id, typedTitle: title });
  const save = (details: TaskDetails) =>
    leaveOnceSaved(saveIfFound(found, (task) => actions.tasks.save(task, details)));
  const page = { heading: 'Edit task', saveLabel: 'Save', state: start, save, retry };
  return <TaskPage key={id} {...page} tasks={listLoaded(state)} close={leave} />;
}
