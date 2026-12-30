import type { Project, ProjectDetails, Task } from '@starter/core';
import { FolderKanban } from 'lucide-react';
import { Empty } from '#src/components/core/Empty/Empty.tsx';
import { LoadStatus, type Loadable } from '#src/components/core/LoadStatus.tsx';
import { Notice, type NoticeProperties } from '#src/components/core/Notice/Notice.tsx';
import { ShortList } from '#src/components/core/ShortList/ShortList.tsx';
import { NewProject } from './NewProject.tsx';
import { ProjectCard } from './ProjectCard.tsx';
import type { ProjectActions } from './useProjectCard.ts';
import { useProjectList } from './useProjectList.ts';

const FEW = 5;

export interface ProjectListProperties {
  readonly state: Loadable<{
    readonly first: readonly Project[];
    readonly second: readonly Task[];
  }>;
  readonly mostActive: number;
  readonly notice: NoticeProperties;
  readonly actions: ProjectActions;
  readonly add: (details: ProjectDetails) => Promise<'saved' | 'failed'>;
  readonly retry: () => void;
}

export function ProjectList({ state, notice, actions, retry, ...options }: ProjectListProperties) {
  const data = state.kind === 'ready' ? state.data : { first: [], second: [] };
  const { groups, advice, ...adding } = useProjectList({ ...options, projects: data.first });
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
            {(project) => <ProjectCard project={project} tasks={data.second} actions={actions} />}
          </ShortList>
        </section>
      ))}
    </>
  );
}
