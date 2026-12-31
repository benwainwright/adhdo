import type { Project } from '@starter/core';
import { ButtonRow } from '#src/components/core/ButtonRow/ButtonRow.tsx';
import { Card } from '#src/components/core/Card/Card.tsx';
import { TaskForm } from '#src/components/domain/tasks/TaskForm/TaskForm.tsx';
import { useAdding } from '#src/hooks/useAdding.ts';
import type { SuggestionControls } from './today-actions.ts';

interface ProjectSuggestionProperties extends SuggestionControls {
  readonly project: Project;
}

export function ProjectSuggestion({ project, about, actions, skip }: ProjectSuggestionProperties) {
  const { isAdding, open, leave, save } = useAdding(actions.tasks.add);
  const { id, title } = project;
  const form = { name: `New step for ${title}`, saveLabel: 'Save step', start: { projectId: id } };
  const choices = [
    { label: 'Add a step', onPress: open },
    { label: 'Show another', onPress: skip },
  ];
  const below = isAdding ? (
    <TaskForm {...form} save={save} close={leave} />
  ) : (
    <ButtonRow look="quiet" name={`Actions for ${title}`} subject={title} actions={choices} />
  );
  return (
    <Card name={title} below={below}>
      {about}
    </Card>
  );
}
