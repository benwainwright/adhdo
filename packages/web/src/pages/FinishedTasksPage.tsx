import { Link } from 'react-router';
import {
  FinishedTasks,
  type FinishedTasksProperties,
} from '#src/components/features/tasks/FinishedTasks.tsx';

export function FinishedTasksPage(finished: FinishedTasksProperties) {
  return (
    <main>
      <h1>Finished tasks</h1>
      <p>
        <Link to="/tasks">Back to tasks</Link>
      </p>
      <FinishedTasks {...finished} />
    </main>
  );
}
