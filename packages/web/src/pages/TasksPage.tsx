import { Link } from 'react-router';
import {
  TaskBacklog,
  type TaskBacklogProperties,
} from '#src/components/features/tasks/TaskBacklog/TaskBacklog.tsx';

export function TasksPage(backlog: TaskBacklogProperties) {
  return (
    <main>
      <h1>Tasks</h1>
      <TaskBacklog {...backlog} />
      <p>
        <Link to="/tasks/finished">Finished tasks</Link>
      </p>
    </main>
  );
}
