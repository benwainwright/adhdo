import type { Project } from '@starter/core';
import { ButtonRow, type Action } from '#src/components/core/ButtonRow/ButtonRow.tsx';
import { DELETE } from '#src/components/core/ButtonRow/delete-look.ts';
import type { useProjectCard } from './useProjectCard.ts';

interface ProjectMoreProperties {
  readonly project: Project;
  readonly card: ReturnType<typeof useProjectCard>;
}

export function ProjectMore({ project, card: { run, switchTo } }: ProjectMoreProperties) {
  const { title, status } = project;
  const actions: Action[] = [
    { label: 'Edit', onPress: switchTo('edit') },
    ...(status === 'active' ? [{ label: 'Pause', onPress: run('pause') }] : []),
    { label: 'Mark as finished', onPress: run('complete') },
    { ...DELETE, onPress: run('archive') },
  ];
  return <ButtonRow look="quiet" name={`More for ${title}`} subject={title} actions={actions} />;
}
