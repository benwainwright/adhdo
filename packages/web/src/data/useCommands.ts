import { useQueryClient, type QueryClient } from '@tanstack/react-query';
import { useRef, useState } from 'react';
import type { NoticeProperties } from '#src/components/core/Notice/Notice.tsx';

export type FindId = (subject: unknown) => string;

export interface Command {
  readonly send: (findId: FindId) => Promise<{ readonly ok: boolean }>;
  readonly done: string;
  readonly failed?: string;
  readonly undo?: () => void;
  readonly expect?: (cache: QueryClient) => void;
}

export type Outcome = 'saved' | 'failed';
export type Run = (command: Command) => Promise<Outcome>;

const NOT_SAVED = 'Couldn’t save that. Nothing has changed, so you can try again.';

async function sendCommand(send: () => ReturnType<Command['send']>): Promise<Outcome> {
  try {
    const { ok } = await send();
    return ok ? 'saved' : 'failed';
  } catch {
    return 'failed';
  }
}

async function sendWithIds(send: Command['send'], unsaved: Map<string, string>): Promise<Outcome> {
  const used = new Set<string>();
  const findId = (subject: unknown) => {
    const key = JSON.stringify(subject);
    const id = unsaved.get(key) ?? crypto.randomUUID();
    unsaved.set(key, id);
    used.add(key);
    return id;
  };
  const outcome = await sendCommand(() => send(findId));
  if (outcome === 'saved') {
    for (const key of used) {
      unsaved.delete(key);
    }
  }
  return outcome;
}

export function useCommands() {
  const cache = useQueryClient();
  const [notice, setNotice] = useState<NoticeProperties>({ text: '' });
  const latest = useRef<Command['send']>(undefined);
  const unsavedIds = useRef(new Map<string, string>());

  const run = async ({ send, done, failed = NOT_SAVED, undo, expect }: Command) => {
    latest.current = send;
    setNotice({ text: '' });
    await cache.cancelQueries();
    const before = cache.getQueriesData({});
    expect?.(cache);
    const outcome = await sendWithIds(send, unsavedIds.current);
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
