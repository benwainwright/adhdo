import type { Project } from '@starter/core';
import { Card } from '#src/components/core/Card/Card.tsx';
import { Meta } from '#src/components/core/Meta/Meta.tsx';
import { ProjectForm } from '#src/components/domain/projects/ProjectForm/ProjectForm.tsx';
import { TaskForm } from '#src/components/domain/tasks/TaskForm/TaskForm.tsx';
import { ProjectButtons } from './ProjectButtons.tsx';
import { ProjectSteps } from './ProjectSteps.tsx';
import { useProjectCard, type ProjectCardProperties } from './useProjectCard.ts';

interface ProjectDetailProperties {
  readonly project: Project;
  readonly card: ReturnType<typeof useProjectCard>;
}

function ProjectDetail({ project, card }: ProjectDetailProperties) {
  const { id, title } = project;
  const stepForm = { name: `New step for ${title}`, saveLabel: 'Save step' };
  return (
    <>
      <ProjectSteps name={`Steps for ${title}`} steps={card.steps} finish={card.finishStep} />
      <ProjectButtons project={project} card={card} />
      {card.panel === 'step' && (
        <TaskForm {...stepForm} start={{ projectId: id }} save={card.addStep} close={card.leave} />
      )}
    </>
  );
}

export function ProjectCard(properties: ProjectCardProperties) {
  const card = useProjectCard(properties);
  const { project } = properties;
  const { title, outcome } = project;
  if (card.panel === 'edit') {
    const form = { name: `Edit ${title}`, saveLabel: 'Save', start: project };
    return (
      <Card name={title}>
        <ProjectForm {...form} save={card.save} close={card.leave} />
      </Card>
    );
  }
  return (
    <Card name={title} below={<ProjectDetail project={project} card={card} />}>
      <h3>{title}</h3>
      <Meta items={[outcome]} />
      {card.isMissingStep && <p>What’s the next small step?</p>}
    </Card>
  );
}
