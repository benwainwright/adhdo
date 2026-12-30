import type { Project } from '@starter/core';
import { ButtonRow } from '#src/components/core/ButtonRow/ButtonRow.tsx';
import type { useProjectCard } from './useProjectCard.ts';

interface ProjectButtonsProperties {
  readonly project: Project;
  readonly card: ReturnType<typeof useProjectCard>;
}

export function ProjectButtons({ project, card }: ProjectButtonsProperties) {
  const { title, status } = project;
  const { panel, run, switchTo } = card;
  const isOver = status === 'completed' || status === 'archived';
  const resume = { label: isOver ? 'Bring back' : 'Resume', onPress: run('resume') };
  const step = { label: 'Add a step', isExpanded: panel === 'step', onPress: switchTo('step') };
  const actions = [...(status === 'active' ? [] : [resume]), ...(isOver ? [] : [step])];
  return <ButtonRow look="quiet" name={`Next for ${title}`} subject={title} actions={actions} />;
}
