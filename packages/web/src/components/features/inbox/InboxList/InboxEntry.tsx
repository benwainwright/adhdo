import { ActionMenu } from '#src/components/core/ActionMenu/ActionMenu.tsx';
import { Card } from '#src/components/core/Card/Card.tsx';
import { EntryChoice } from './EntryChoice.tsx';
import { useInboxEntry, type InboxEntryOptions } from './useInboxEntry.ts';

export function InboxEntry(options: InboxEntryOptions) {
  const entry = useInboxEntry(options);
  const { text } = options.item;
  return (
    <ActionMenu subject={text} actions={entry.menu}>
      {(more) => (
        <Card name={text} aside={more} below={<EntryChoice text={text} entry={entry} />}>
          <p>{text}</p>
        </Card>
      )}
    </ActionMenu>
  );
}
