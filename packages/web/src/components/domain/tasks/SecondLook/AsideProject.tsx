import type { Project, ProjectChange } from '@starter/core';
import { ButtonRow } from '#src/components/core/ButtonRow/ButtonRow.tsx';
import { DELETE } from '#src/components/core/ButtonRow/delete-look.ts';
import type { SecondLookActions } from './second-look-actions.ts';

interface AsideProjectProperties {
  readonly project: Project;
  readonly actions: SecondLookActions;
}

export function AsideProject({ project, actions }: AsideProjectProperties) {
  const { title } = project;
  const makeRun = (kind: ProjectChange['kind']) => () =>
    void actions.projects.update(project, { kind });
  const choices = [
    { label: 'Resume', onPress: makeRun('resume') },
    { label: 'Keep it paused', onPress: makeRun('pause') },
    { ...DELETE, onPress: makeRun('archive') },
  ];
  return <ButtonRow look="quiet" name={`Actions for ${title}`} subject={title} actions={choices} />;
}
