import { inboxList, type Capture } from '@starter/core';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import type { CapturedItem } from '#src/components/features/inbox/Capture/CapturedRow.tsx';
import { client } from '#src/data/client.ts';
import { toLoadable } from '#src/data/toLoadable.ts';
import type { Outcome } from '#src/data/useCommands.ts';

const SAVED = 'Saved to your inbox.';
const NOT_SAVED = 'Couldn’t save that. Press + to try again.';

async function loadInbox() {
  const response = await client.api.inbox.$get();
  return inboxList.parse(await response.json()).items;
}

async function sendCapture({ id, text }: Capture): Promise<Outcome> {
  try {
    const response = await client.api.inbox.$post({ json: { id, text } });
    return response.ok ? 'saved' : 'failed';
  } catch {
    return 'failed';
  }
}

const withItem = (items: readonly CapturedItem[], item: CapturedItem) =>
  items.some(({ id }) => id === item.id)
    ? items.map((other) => (other.id === item.id ? item : other))
    : [item, ...items];

export function useInbox() {
  const cache = useQueryClient();
  const inbox = useQuery({ queryKey: ['inbox'], queryFn: loadInbox });
  const [captured, setCaptured] = useState<readonly CapturedItem[]>([]);
  const [notice, setNotice] = useState('');

  const save = async (item: Capture) => {
    setNotice('');
    setCaptured((current) => withItem(current, { ...item, status: 'saving' }));
    const status = await sendCapture(item);
    setCaptured((current) => withItem(current, { ...item, status }));
    setNotice(status === 'saved' ? SAVED : NOT_SAVED);
    if (status === 'failed') {
      return;
    }
    await cache.cancelQueries({ queryKey: ['inbox'] });
    await inbox.refetch();
  };

  const listed = new Set(inbox.data?.map(({ id }) => id));
  return {
    state: toLoadable(inbox),
    captured: captured.filter(({ id }) => !listed.has(id)),
    notice,
    retry: () => void inbox.refetch(),
    add: (text: string) => save({ id: crypto.randomUUID(), text }),
    saveAgain: save,
  };
}
