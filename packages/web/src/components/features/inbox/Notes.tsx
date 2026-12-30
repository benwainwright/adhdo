import type { InboxItem, InboxOutcome } from '@starter/core';
import { Trash2, Undo2 } from 'lucide-react';
import { ButtonRow } from '#src/components/core/ButtonRow/ButtonRow.tsx';
import { Card } from '#src/components/core/Card/Card.tsx';
import { LoadStatus, type Loadable } from '#src/components/core/LoadStatus.tsx';
import { Part } from '#src/components/core/Part/Part.tsx';
import { ShortList } from '#src/components/core/ShortList/ShortList.tsx';

const FEW = 5;

export interface NotesProperties {
  readonly state: Loadable<readonly InboxItem[]>;
  readonly sort: (item: InboxItem, outcome: InboxOutcome) => void;
  readonly retry: () => void;
}

function Note({ item, sort }: { readonly item: InboxItem } & Pick<NotesProperties, 'sort'>) {
  const { text } = item;
  const makeSort = (kind: 'unprocessed' | 'discarded') => () => {
    sort(item, { kind });
  };
  const actions = [
    {
      label: 'Back to inbox',
      icon: Undo2,
      hidesLabel: 'onPhones' as const,
      onPress: makeSort('unprocessed'),
    },
    {
      label: 'Discard',
      icon: Trash2,
      hidesLabel: 'always' as const,
      onPress: makeSort('discarded'),
    },
  ];
  const row = { look: 'bare' as const, name: `What to do with ${text}`, subject: text };
  return (
    <Card name={text} aside={<ButtonRow {...row} actions={actions} />}>
      <p>{text}</p>
    </Card>
  );
}

export function Notes({ state, sort, retry }: NotesProperties) {
  return (
    <Part name="Notes">
      {state.kind === 'ready' ? (
        <ShortList name="Notes" items={state.data} limit={FEW}>
          {(item) => <Note item={item} sort={sort} />}
        </ShortList>
      ) : (
        <LoadStatus kind={state.kind} what="your notes" retry={retry} />
      )}
      {state.kind === 'ready' && state.data.length === 0 && <p>Nothing kept as a note.</p>}
    </Part>
  );
}
