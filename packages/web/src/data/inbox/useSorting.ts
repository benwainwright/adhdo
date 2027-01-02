import { inboxList } from '@starter/core';
import { useQuery } from '@tanstack/react-query';
import { client } from '#src/data/client.ts';
import { toLoadable } from '#src/data/toLoadable.ts';
import { useCommands } from '#src/data/useCommands.ts';
import { createSort } from './create-sort.ts';

async function loadNotes() {
  const response = await client.api.notes.$get();
  return inboxList.parse(await response.json()).items;
}

export function useSorting() {
  const { notice, run } = useCommands();
  const notes = useQuery({ queryKey: ['notes'], queryFn: loadNotes });
  return {
    notice,
    notes: toLoadable(notes),
    retryNotes: () => void notes.refetch(),
    sort: createSort(run),
  };
}
