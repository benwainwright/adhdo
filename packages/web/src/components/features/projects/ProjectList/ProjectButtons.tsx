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
    return <ButtonRow look="quiet" name={name} subject={title} actions={actions} />;
  }
  const pause = { label: 'Pause', onPress: run('pause') };
  const resume = { label: 'Resume', onPress: run('resume') };
  const actions = [
    { label: 'Add a step', isExpanded: panel === 'step', onPress: switchTo('step') },
    status === 'active' ? pause : resume,
    { label: 'More', isExpanded: panel === 'more', onPress: switchTo('more') },
  ];
  const row = { look: 'quiet' as const, subject: title };
  const more = [
    { label: 'Edit', onPress: switchTo('edit') },
    { label: 'It’s finished', onPress: run('complete') },
    { label: 'Let it go', onPress: run('archive') },
  ];
  return (
    <>
      <ButtonRow {...row} name={name} actions={actions} />
      {panel === 'more' && <ButtonRow {...row} name={`More for ${title}`} actions={more} />}
    </>
  );
}
