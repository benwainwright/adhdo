import type { Task } from '@starter/core';
import { ButtonRow } from '#src/components/core/ButtonRow/ButtonRow.tsx';
import { SplitForm } from '#src/components/domain/tasks/SplitForm/SplitForm.tsx';
import { useAdding } from '#src/hooks/useAdding.ts';
import type { TodayActions } from './today-actions.ts';

interface TooBigProperties {
  readonly task: Task;
  readonly actions: TodayActions;
}

export function TooBig({ task, actions }: TooBigProperties) {
  const { title } = task;
  const { isAdding, open, leave, save } = useAdding((titles: readonly string[]) =>
    actions.tasks.split(task, titles),
  );
  const choices = [{ label: 'Break into steps', onPress: open }];
  return isAdding ? (
    <SplitForm title={title} save={save} close={leave} />
  ) : (
    <>
      <p>{`If you like, “${title}” could become something smaller.`}</p>
      <ButtonRow look="quiet" name={`Actions for ${title}`} subject={title} actions={choices} />
    </>
  );
}
