import type { Clock } from '@starter/core';
import { ButtonRow } from '#src/components/core/ButtonRow/ButtonRow.tsx';
import { MORE } from '#src/components/core/ButtonRow/more-look.ts';
import { Card } from '#src/components/core/Card/Card.tsx';
import { Meta } from '#src/components/core/Meta/Meta.tsx';
import { ProjectForm } from '#src/components/domain/projects/ProjectForm/ProjectForm.tsx';
import { ProjectDetail } from './ProjectDetail.tsx';
import { useProjectCard, type ProjectCardOptions } from './useProjectCard.ts';

interface ProjectCardProperties extends ProjectCardOptions {
  readonly clock: Clock;
}

export function ProjectCard({ clock, ...options }: ProjectCardProperties) {
  const card = useProjectCard(options);
  const { project, actions } = options;
  const { title, outcome, status } = project;
  if (card.panel === 'edit') {
    const form = { name: `Edit ${title}`, saveLabel: 'Save', start: project };
    return (
      <Card name={title}>
        <ProjectForm {...form} save={card.save} close={card.leave} />
      </Card>
    );
  }
  const row = { look: 'bare' as const, name: `Actions for ${title}`, subject: title };
  const more = { ...MORE, isExpanded: card.panel === 'more', onPress: card.switchTo('more') };
  const isOver = status === 'completed' || status === 'archived';
  const aside = isOver ? undefined : <ButtonRow {...row} actions={[more]} />;
  const below = <ProjectDetail {...{ project, clock, card }} stepActions={actions.steps} />;
  return (
    <Card name={title} aside={aside} below={below}>
      <h3>{title}</h3>
      <Meta items={[outcome]} />
      {card.isMissingStep && <p>What’s the next small step?</p>}
    </Card>
  );
}
