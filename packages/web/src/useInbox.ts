import { inboxList, type Capture } from '@starter/core';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { client } from './client.ts';
import type { CapturedItem } from './components/features/inbox/Inbox/CapturedRow.tsx';
import type { InboxState } from './components/features/inbox/Inbox/Inbox.tsx';

const SAVED = 'Saved to your inbox.';
const NOT_SAVED = 'Couldn’t save that. It’s still here, so you can try again.';

async function loadInbox() {
  const response = await client.api.inbox.$get();
  return inboxList.parse(await response.json()).items;
}

async function sendCapture({ id, text }: Capture): Promise<'saved' | 'failed'> {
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
  const inbox = useQuery({ queryKey: ['inbox'], queryFn: loadInbox });
  const [captured, setCaptured] = useState<readonly CapturedItem[]>([]);
  const [notice, setNotice] = useState('');

  const save = async (item: Capture) => {
    setNotice('');
    setCaptured((current) => withItem(current, { ...item, status: 'saving' }));
    const status = await sendCapture(item);
    setCaptured((current) => withItem(current, { ...item, status }));
    setNotice(status === 'saved' ? SAVED : NOT_SAVED);
    if (status === 'saved') {
      void inbox.refetch();
    }
  };

  const listed = new Set(inbox.data?.map(({ id }) => id));
  const unloaded: InboxState = { kind: inbox.isPending ? 'loading' : 'failed' };
  const state: InboxState = inbox.data ? { kind: 'ready', items: inbox.data } : unloaded;
  return {
    state,
    captured: captured.filter(({ id }) => !listed.has(id)),
    notice,
    retry: () => void inbox.refetch(),
    add: (text: string) => save({ id: crypto.randomUUID(), text }),
    saveAgain: save,
  };
}
