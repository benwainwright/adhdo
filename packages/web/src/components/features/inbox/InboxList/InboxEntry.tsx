import { ButtonRow } from '#src/components/core/ButtonRow/ButtonRow.tsx';
import { Card } from '#src/components/core/Card/Card.tsx';
import { EntryChoice } from './EntryChoice.tsx';
import { useInboxEntry, type InboxEntryOptions } from './useInboxEntry.ts';

export function InboxEntry(options: InboxEntryOptions) {
  const entry = useInboxEntry(options);
  const { text } = options.item;
  const row = { look: 'bare' as const, name: `Other choices for ${text}`, subject: text };
  return (
    <Card
      name={text}
      aside={<ButtonRow {...row} actions={entry.aside} />}
      below={<EntryChoice text={text} entry={entry} />}
    >
      <p>{text}</p>
    </Card>
  );
}
