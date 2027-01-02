import { ButtonRow } from '#src/components/core/ButtonRow/ButtonRow.tsx';
import { Meta } from '#src/components/core/Meta/Meta.tsx';
import { ResponsibilityForm } from '#src/components/domain/responsibilities/ResponsibilityForm/ResponsibilityForm.tsx';
import type { useInboxEntry } from './useInboxEntry.ts';

interface EntryChoiceProperties {
  readonly text: string;
  readonly entry: ReturnType<typeof useInboxEntry>;
}

export function EntryChoice({ text, entry }: EntryChoiceProperties) {
  if (entry.panel === 'responsibility') {
    return (
      <ResponsibilityForm
        name={`Make a responsibility from ${text}`}
        saveLabel="Save responsibility"
        start={entry.start}
        save={entry.saveResponsibility}
        close={entry.leave}
      />
    );
  }
  const row = { look: 'quiet' as const, subject: text };
  return (
    <>
      <Meta items={['If it’s a task, how big is it?']} />
      <ButtonRow {...row} look="tile" name={`How big is ${text}?`} actions={entry.sizes} />
      <ButtonRow {...row} name={`What else to do with ${text}`} actions={entry.actions} />
    </>
  );
}
