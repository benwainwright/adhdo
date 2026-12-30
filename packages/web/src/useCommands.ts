import { useQueryClient, type QueryClient } from '@tanstack/react-query';
import { useRef, useState } from 'react';
import type { NoticeProperties } from './components/core/Notice/Notice.tsx';

export interface Command {
  readonly send: () => Promise<{ readonly ok: boolean }>;
  readonly done: string;
  readonly failed?: string;
  readonly undo?: () => void;
  readonly expect?: (cache: QueryClient) => void;
}

export type Outcome = 'saved' | 'failed';
export type Run = (command: Command) => Promise<Outcome>;

const NOT_SAVED = 'Couldn’t save that. Nothing has changed, so you can try again.';

async function sendCommand(send: Command['send']): Promise<Outcome> {
  try {
    const { ok } = await send();
    return ok ? 'saved' : 'failed';
  } catch {
    return 'failed';
  }
}

export function useCommands() {
  const cache = useQueryClient();
  const [notice, setNotice] = useState<NoticeProperties>({ text: '' });
  const latest = useRef<Command['send']>(undefined);

  const run = async ({ send, done, failed = NOT_SAVED, undo, expect }: Command) => {
    latest.current = send;
    setNotice({ text: '' });
    await cache.cancelQueries();
    const before = cache.getQueriesData({});
    expect?.(cache);
    const outcome = await sendCommand(send);
    if (outcome === 'failed') {
      for (const [key, data] of before) {
        cache.setQueryData(key, data);
      }
      setNotice({ text: failed });
    } else if (latest.current === send) {
      setNotice({ text: done, undo });
    }
    void cache.invalidateQueries();
    return outcome;
  };

  return { notice, run };
}
