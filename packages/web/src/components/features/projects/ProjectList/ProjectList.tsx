import type { Clock, Project, ProjectDetails, Task } from '@starter/core';
import { FolderKanban } from 'lucide-react';
import { Empty } from '#src/components/core/Empty/Empty.tsx';
import { LoadStatus, type Loadable } from '#src/components/core/LoadStatus.tsx';
import { Notice, type NoticeProperties } from '#src/components/core/Notice/Notice.tsx';
import { ShortList } from '#src/components/core/ShortList/ShortList.tsx';
import type { Outcome } from '#src/data/useCommands.ts';
import { NewProject } from './NewProject.tsx';
import { ProjectCard } from './ProjectCard.tsx';
import type { ProjectActions } from './useProjectCard.ts';
import { useProjectList } from './useProjectList.ts';

const FEW = 5;

export interface ProjectListProperties {
  readonly state: Loadable<{
    readonly projects: readonly Project[];
    readonly tasks: readonly Task[];
  }>;
  readonly mostActive: number;
  readonly clock: Clock;
  readonly notice: NoticeProperties;
  readonly actions: ProjectActions;
  readonly add: (details: ProjectDetails) => Promise<Outcome>;
  readonly retry: () => void;
}

export function ProjectList(properties: ProjectListProperties) {
  const { state, notice, clock, actions, retry, ...options } = properties;
  const data = state.kind === 'ready' ? state.data : { projects: [], tasks: [] };
  const shared = { tasks: data.tasks, clock, actions };
  const { groups, advice, ...adding } = useProjectList({ ...options, projects: data.projects });
  return (
    <>
      <NewProject {...adding} />
      <Notice {...notice} />
      {state.kind !== 'ready' && (
        <LoadStatus kind={state.kind} what="your projects" retry={retry} />
      )}
      {state.kind === 'ready' && groups.length === 0 && (
        <Empty icon={FolderKanban} text="No projects at the moment." />
      )}
      {advice !== '' && <p>{advice}</p>}
      {groups.map(({ name, projects }) => (
        <section key={name} aria-label={name}>
          <h2>{name}</h2>
          <ShortList name={name} items={projects} limit={FEW}>
            {(project) => <ProjectCard {...shared} project={project} />}
          </ShortList>
        </section>
      ))}
    </>
  );
}
