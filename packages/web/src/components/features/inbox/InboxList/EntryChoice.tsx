import { ButtonRow } from '#src/components/core/ButtonRow/ButtonRow.tsx';
import { Meta } from '#src/components/core/Meta/Meta.tsx';
import { ProjectForm } from '#src/components/domain/projects/ProjectForm/ProjectForm.tsx';
import { ResponsibilityForm } from '#src/components/domain/responsibilities/ResponsibilityForm/ResponsibilityForm.tsx';
import { TaskForm } from '#src/components/domain/tasks/TaskForm/TaskForm.tsx';
import type { useInboxEntry } from './useInboxEntry.ts';

interface EntryChoiceProperties {
  readonly text: string;
  readonly entry: ReturnType<typeof useInboxEntry>;
}

function EntryButtons({ text, entry }: EntryChoiceProperties) {
  const row = { look: 'quiet' as const, subject: text };
  return (
    <>
      <Meta items={['If it’s a task, how big is it?']} />
      <ButtonRow {...row} look="tile" name={`How big is ${text}?`} actions={entry.sizes} />
      <ButtonRow {...row} name={`What else to do with ${text}`} actions={entry.actions} />
      {entry.panel === 'more' && (
        <ButtonRow {...row} name={`More for ${text}`} actions={entry.more} />
      )}
    </>
  );
}

export function EntryChoice({ text, entry }: EntryChoiceProperties) {
  const { starts, leave } = entry;
  const describeForm = (kind: string) => ({
    name: `Make a ${kind} from ${text}`,
    saveLabel: `Save ${kind}`,
    close: leave,
  });
  switch (entry.panel) {
    case 'task': {
      return <TaskForm {...describeForm('task')} start={starts.task} save={entry.saveTask} />;
    }
    case 'project': {
      const form = describeForm('project');
      return <ProjectForm {...form} start={starts.project} save={entry.saveProject} />;
    }
    case 'responsibility': {
      const form = { ...describeForm('responsibility'), start: starts.responsibility };
      return <ResponsibilityForm {...form} save={entry.saveResponsibility} />;
    }
    case 'more':
    case 'none': {
      return <EntryButtons text={text} entry={entry} />;
    }
  }
}
