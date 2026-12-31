import { inboxList, type InboxItem, type InboxOutcome } from '@starter/core';
import { useQuery } from '@tanstack/react-query';
import { client } from '#src/data/client.ts';
import { toLoadable } from '#src/data/toLoadable.ts';
import { useCommands, type Outcome } from '#src/data/useCommands.ts';

function describeOutcome({ kind }: InboxOutcome) {
  switch (kind) {
    case 'unprocessed': {
      return 'Back in your inbox.';
    }
    case 'note': {
      return 'Kept as a note.';
    }
    case 'discarded': {
      return 'Deleted.';
    }
    case 'task': {
      return 'Now a task.';
    }
    case 'project': {
      return 'Now a project.';
    }
    case 'responsibility': {
      return 'Now a responsibility.';
    }
  }
}

const isReversible = ({ kind }: InboxOutcome) => kind === 'note' || kind === 'discarded';

async function loadNotes() {
  const response = await client.api.notes.$get();
  return inboxList.parse(await response.json()).items;
}

export function useSorting() {
  const { notice, run } = useCommands();
  const notes = useQuery({ queryKey: ['notes'], queryFn: loadNotes });

  const sort = async (item: InboxItem, outcome: InboxOutcome): Promise<Outcome> =>
    run({
      send: () => client.api.inbox[':id'].outcome.$put({ param: { id: item.id }, json: outcome }),
      done: describeOutcome(outcome),
      expect: (cache) => {
        for (const key of ['inbox', 'notes']) {
          cache.setQueryData<InboxItem[]>([key], (items) =>
            items?.filter(({ id }) => id !== item.id),
          );
        }
      },
      ...(isReversible(outcome) && { undo: () => void sort(item, { kind: 'unprocessed' }) }),
    });

  return {
    notice,
    notes: toLoadable(notes),
    retryNotes: () => void notes.refetch(),
    sort,
  };
}
