import { Link } from 'react-router';
import {
  TaskBacklog,
  type TaskBacklogProperties,
} from '#src/components/features/tasks/TaskBacklog/TaskBacklog.tsx';

export function TasksPage(backlog: TaskBacklogProperties) {
  return (
    <main>
      <TaskBacklog {...backlog} />
      <p>
        <Link to="/tasks/finished" className="page-link">
          Finished tasks
        </Link>
      </p>
    </main>
  );
}
