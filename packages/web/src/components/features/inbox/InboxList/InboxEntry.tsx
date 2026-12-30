import { ButtonRow } from '#src/components/core/ButtonRow/ButtonRow.tsx';
import { Card } from '#src/components/core/Card/Card.tsx';
import { TaskForm } from '#src/components/domain/tasks/TaskForm/TaskForm.tsx';
import { useInboxEntry, type InboxEntryOptions } from './useInboxEntry.ts';

export function InboxEntry(options: InboxEntryOptions) {
  const { isMakingTask, start, saveTask, leave, actions } = useInboxEntry(options);
  const { text } = options.item;
  return (
    <Card name={text}>
      <p>{text}</p>
      {isMakingTask ? (
        <TaskForm
          name={`Make a task from ${text}`}
          saveLabel="Save task"
          start={start}
          save={saveTask}
          close={leave}
        />
      ) : (
        <ButtonRow name={`What to do with ${text}`} subject={text} actions={actions} />
      )}
    </Card>
  );
}
