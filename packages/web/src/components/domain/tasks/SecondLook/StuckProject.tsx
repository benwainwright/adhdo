import type { Project, ProjectChange } from '@starter/core';
import { ButtonRow } from '#src/components/core/ButtonRow/ButtonRow.tsx';
import { DELETE } from '#src/components/core/ButtonRow/delete-look.ts';
import { TaskForm } from '#src/components/domain/tasks/TaskForm/TaskForm.tsx';
import { useAdding } from '#src/hooks/useAdding.ts';
import type { SecondLookActions } from './second-look-actions.ts';

interface StuckProjectProperties {
  readonly project: Project;
  readonly actions: SecondLookActions;
}

export function StuckProject({ project, actions }: StuckProjectProperties) {
  const { isAdding, open, leave, save } = useAdding(actions.tasks.add);
  const { id, title } = project;
  const makeRun = (kind: ProjectChange['kind']) => () =>
    void actions.projects.update(project, { kind });
  const form = { name: `New step for ${title}`, saveLabel: 'Save step', start: { projectId: id } };
  const choices = [
    { label: 'Keep it', onPress: makeRun('keep') },
    { label: 'Add a step', onPress: open },
    { label: 'Pause', onPress: makeRun('pause') },
    { ...DELETE, onPress: makeRun('archive') },
  ];
  return isAdding ? (
    <TaskForm {...form} save={save} close={leave} />
  ) : (
    <ButtonRow look="quiet" name={`Actions for ${title}`} subject={title} actions={choices} />
  );
}
