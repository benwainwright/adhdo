import { useTaskActions } from '#src/data/tasks/useTaskActions.ts';
import { useFinishedTasks, useTasks } from '#src/data/tasks/useTasks.ts';
import { useClock } from '#src/hooks/useClock.ts';
import { FinishedTasksPage } from '#src/pages/FinishedTasksPage.tsx';
import { TasksPage } from '#src/pages/TasksPage.tsx';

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
