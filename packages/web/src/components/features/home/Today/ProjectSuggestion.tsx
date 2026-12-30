import type { Project } from '@starter/core';
import { ButtonRow } from '#src/components/core/ButtonRow/ButtonRow.tsx';
import { TaskForm } from '#src/components/domain/tasks/TaskForm/TaskForm.tsx';
import { useAdding } from '#src/useAdding.ts';
import type { SuggestionControls } from './today-actions.ts';

interface ProjectSuggestionProperties extends SuggestionControls {
  readonly project: Project;
}

export function ProjectSuggestion({ project, actions, skip }: ProjectSuggestionProperties) {
  const { isAdding, open, leave, save } = useAdding(actions.tasks.add);
  const { id, title } = project;
  const form = { name: `New step for ${title}`, saveLabel: 'Save step', start: { projectId: id } };
  const choices = [
    { label: 'Add a step', onPress: open },
    { label: 'Something else', onPress: skip },
  ];
  return isAdding ? (
    <TaskForm {...form} save={save} close={leave} />
  ) : (
    <ButtonRow name={`Actions for ${title}`} subject={title} actions={choices} />
  );
}
