import type { InboxItem, InboxOutcome } from '@starter/core';
import { ButtonRow } from '#src/components/core/ButtonRow/ButtonRow.tsx';
import { Card } from '#src/components/core/Card/Card.tsx';
import { LoadStatus, type Loadable } from '#src/components/core/LoadStatus.tsx';
import { ShortList } from '#src/components/core/ShortList/ShortList.tsx';

const FEW = 5;

export interface NotesProperties {
  readonly state: Loadable<readonly InboxItem[]>;
  readonly sort: (item: InboxItem, outcome: InboxOutcome) => void;
  readonly retry: () => void;
}

function Note({ item, sort }: { readonly item: InboxItem } & Pick<NotesProperties, 'sort'>) {
  const actions = [
    {
      label: 'Back to inbox',
      onPress: () => {
        sort(item, { kind: 'unprocessed' });
      },
    },
    {
      label: 'Discard',
      onPress: () => {
        sort(item, { kind: 'discarded' });
      },
    },
  ];
  return (
    <Card name={item.text}>
      <p>{item.text}</p>
      <ButtonRow name={`What to do with ${item.text}`} subject={item.text} actions={actions} />
    </Card>
  );
}

export function Notes({ state, sort, retry }: NotesProperties) {
  return (
    <section aria-labelledby="notes-heading">
      <h2 id="notes-heading">Notes</h2>
      {state.kind === 'ready' ? (
        <ShortList name="Notes" items={state.data} limit={FEW}>
          {(item) => <Note item={item} sort={sort} />}
        </ShortList>
      ) : (
        <LoadStatus kind={state.kind} what="your notes" retry={retry} />
      )}
      {state.kind === 'ready' && state.data.length === 0 && <p>Nothing kept as a note.</p>}
    </section>
  );
}
