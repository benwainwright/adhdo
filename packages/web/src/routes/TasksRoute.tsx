import { FinishedTasksPage } from '#src/pages/FinishedTasksPage.tsx';
import { TasksPage } from '#src/pages/TasksPage.tsx';
import { useClock } from '#src/useClock.ts';
import { useTaskActions } from '#src/useTaskActions.ts';
import { useFinishedTasks, useTasks } from '#src/useTasks.ts';

export function TasksRoute() {
  return <TasksPage {...useTasks()} {...useTaskActions()} clock={useClock()} />;
}

export function FinishedTasksRoute() {
  const { notice, actions } = useTaskActions();
  return (
    <FinishedTasksPage
      {...useFinishedTasks()}
      notice={notice}
      clock={useClock()}
      reopen={(task) => void actions.update(task, { kind: 'reopen' })}
    />
  );
}
