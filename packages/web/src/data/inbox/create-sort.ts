import type { InboxItem, InboxOutcome } from '@starter/core';
import { client } from '#src/data/client.ts';
import type { Outcome, Run } from '#src/data/useCommands.ts';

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

export function createSort(run: Run) {
  const sort = async (sorted: Pick<InboxItem, 'id'>, outcome: InboxOutcome): Promise<Outcome> =>
    run({
      send: () => client.api.inbox[':id'].outcome.$put({ param: { id: sorted.id }, json: outcome }),
      done: describeOutcome(outcome),
      expect: (cache) => {
        for (const key of ['inbox', 'notes']) {
          cache.setQueryData<InboxItem[]>([key], (items) =>
            items?.filter(({ id }) => id !== sorted.id),
          );
        }
      },
      ...(isReversible(outcome) && { undo: () => void sort(sorted, { kind: 'unprocessed' }) }),
    });
  return sort;
}
