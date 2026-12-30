import { PageHeader } from '#src/components/core/PageHeader/PageHeader.tsx';
import {
  InboxList,
  type InboxListProperties,
} from '#src/components/features/inbox/InboxList/InboxList.tsx';
import { Notes, type NotesProperties } from '#src/components/features/inbox/Notes.tsx';

interface InboxPageProperties {
  readonly inbox: InboxListProperties;
  readonly notes: NotesProperties;
}

export function InboxPage({ inbox, notes }: InboxPageProperties) {
  return (
    <main>
      <PageHeader title="Inbox" />
      <InboxList {...inbox} />
      <Notes {...notes} />
    </main>
  );
}
