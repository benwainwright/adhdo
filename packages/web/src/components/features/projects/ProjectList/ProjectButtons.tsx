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
  const name = `Actions for ${title}`;
  if (status === 'completed' || status === 'archived') {
    const actions = [{ label: 'Bring back', onPress: run('resume') }];
    return <ButtonRow name={name} subject={title} actions={actions} />;
  }
  const pause = { label: 'Pause', onPress: run('pause') };
  const resume = { label: 'Resume', onPress: run('resume') };
  const actions = [
    { label: 'Add a step', onPress: switchTo('step') },
    status === 'active' ? pause : resume,
    { label: 'More', onPress: switchTo('more') },
  ];
  const more = [
    { label: 'Edit', onPress: switchTo('edit') },
    { label: 'It’s finished', onPress: run('complete') },
    { label: 'Let it go', onPress: run('archive') },
  ];
  return (
    <>
      <ButtonRow name={name} subject={title} actions={actions} />
      {panel === 'more' && <ButtonRow name={`More for ${title}`} subject={title} actions={more} />}
    </>
  );
}
