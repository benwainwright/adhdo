import type { Clock } from '@starter/core';
import { ActionMenu } from '#src/components/core/ActionMenu/ActionMenu.tsx';
import { Card } from '#src/components/core/Card/Card.tsx';
import { Meta } from '#src/components/core/Meta/Meta.tsx';
import { ProjectForm } from '#src/components/domain/projects/ProjectForm/ProjectForm.tsx';
import { listProjectActions } from './list-project-actions.ts';
import { ProjectDetail } from './ProjectDetail.tsx';
import { useProjectCard, type ProjectCardOptions } from './useProjectCard.ts';

interface ProjectCardProperties extends ProjectCardOptions {
  readonly clock: Clock;
}

export function ProjectCard({ clock, ...options }: ProjectCardProperties) {
  const card = useProjectCard(options);
  const { project, actions } = options;
  const { title, outcome } = project;
  if (card.panel === 'edit') {
    const form = { name: `Edit ${title}`, saveLabel: 'Save', start: project };
    return (
      <Card name={title}>
        <ProjectForm {...form} save={card.save} close={card.leave} />
      </Card>
    );
  }
  const below = <ProjectDetail {...{ project, clock, card }} stepActions={actions.steps} />;
  return (
    <ActionMenu subject={title} actions={listProjectActions(project, card)}>
      {(more) => (
        <Card name={title} aside={more} below={below}>
          <h3>{title}</h3>
          <Meta items={[outcome]} />
          {card.isMissingStep && <p>What’s the next small step?</p>}
        </Card>
      )}
    </ActionMenu>
  );
}
