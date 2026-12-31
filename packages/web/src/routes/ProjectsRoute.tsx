import { useProjectActions } from '#src/data/projects/useProjectActions.ts';
import { useProjects } from '#src/data/projects/useProjects.ts';
import { usePreferences } from '#src/data/settings/usePreferences.ts';
import { useTasks } from '#src/data/tasks/useTasks.ts';
import { toLoadablePair } from '#src/data/toLoadable.ts';
import { useClock } from '#src/hooks/useClock.ts';
import { ProjectsPage } from '#src/pages/ProjectsPage.tsx';

export function ProjectsRoute() {
  const projects = useProjects();
  const tasks = useTasks();
  const { choices } = usePreferences();
  const loaded = toLoadablePair(projects.state, tasks.state);
  return (
    <ProjectsPage
      {...useProjectActions()}
      clock={useClock()}
      mostActive={choices.activeProjects}
      state={
        loaded.kind === 'ready'
          ? { kind: 'ready', data: { projects: loaded.data.first, tasks: loaded.data.second } }
          : loaded
      }
      retry={() => {
        projects.retry();
        tasks.retry();
      }}
    />
  );
}
