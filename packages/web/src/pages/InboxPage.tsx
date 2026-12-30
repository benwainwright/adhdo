import { PageHeader } from '#src/components/core/PageHeader/PageHeader.tsx';
import {
  Capture,
  type CaptureProperties,
} from '#src/components/features/inbox/Capture/Capture.tsx';
import {
  InboxList,
  type InboxListProperties,
} from '#src/components/features/inbox/InboxList/InboxList.tsx';
import { Notes, type NotesProperties } from '#src/components/features/inbox/Notes.tsx';

interface InboxPageProperties {
  readonly capture: CaptureProperties;
  readonly inbox: InboxListProperties;
  readonly notes: NotesProperties;
}

export function InboxPage({ capture, inbox, notes }: InboxPageProperties) {
  return (
    <main>
      <PageHeader title="Inbox" />
      <Capture {...capture} />
      <InboxList {...inbox} />
      <Notes {...notes} />
    </main>
  );
}
