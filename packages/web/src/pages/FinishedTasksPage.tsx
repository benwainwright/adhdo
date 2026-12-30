import { Link } from 'react-router';
import { PageHeader } from '#src/components/core/PageHeader/PageHeader.tsx';
import {
  FinishedTasks,
  type FinishedTasksProperties,
} from '#src/components/features/tasks/FinishedTasks.tsx';

export function FinishedTasksPage(finished: FinishedTasksProperties) {
  return (
    <main>
      <PageHeader title="Finished tasks">
        <Link to="/tasks" className="page-link">
          Back to tasks
        </Link>
      </PageHeader>
      <FinishedTasks {...finished} />
    </main>
  );
}
