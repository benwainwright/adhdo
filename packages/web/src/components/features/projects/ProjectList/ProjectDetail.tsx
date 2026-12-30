import type { Clock, Project } from '@starter/core';
import type { TaskActions } from '#src/components/domain/tasks/TaskCard/useTaskCard.ts';
import { TaskForm } from '#src/components/domain/tasks/TaskForm/TaskForm.tsx';
import { ProjectButtons } from './ProjectButtons.tsx';
import { ProjectMore } from './ProjectMore.tsx';
import { ProjectSteps } from './ProjectSteps.tsx';
import type { useProjectCard } from './useProjectCard.ts';

interface ProjectDetailProperties {
  readonly project: Project;
  readonly clock: Clock;
  readonly card: ReturnType<typeof useProjectCard>;
  readonly stepActions: TaskActions;
}

export function ProjectDetail({ project, clock, card, stepActions }: ProjectDetailProperties) {
  const { id, title } = project;
  const steps = { name: `Steps for ${title}`, steps: card.steps, clock, actions: stepActions };
  const stepForm = { name: `New step for ${title}`, saveLabel: 'Save step' };
  return (
    <>
      {card.panel === 'more' && <ProjectMore project={project} card={card} />}
      <ProjectSteps {...steps} />
      {card.panel === 'step' ? (
        <TaskForm {...stepForm} start={{ projectId: id }} save={card.addStep} close={card.leave} />
      ) : (
        <ProjectButtons project={project} card={card} />
      )}
    </>
  );
}
