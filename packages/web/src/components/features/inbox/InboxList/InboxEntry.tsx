import { Card } from '#src/components/core/Card/Card.tsx';
import { EntryChoice } from './EntryChoice.tsx';
import { useInboxEntry, type InboxEntryOptions } from './useInboxEntry.ts';

export function InboxEntry(options: InboxEntryOptions) {
  const entry = useInboxEntry(options);
  const { text } = options.item;
  return (
    <Card name={text}>
      <p>{text}</p>
      <EntryChoice text={text} entry={entry} />
    </Card>
  );
}
