import { LONGEST_TITLE, type InboxItem, type InboxOutcome, type TaskDetails } from '@starter/core';
import { useState } from 'react';

export type Sort = (item: InboxItem, outcome: InboxOutcome) => Promise<'saved' | 'failed'>;

export interface InboxEntryOptions {
  readonly item: InboxItem;
  readonly sort: Sort;
  readonly skip: (item: InboxItem) => void;
}

function makeStart(text: string) {
  const title = text.replace(/\n.*/su, '').slice(0, LONGEST_TITLE);
  return { title, notes: title === text ? '' : text };
}

export function useInboxEntry({ item, sort, skip }: InboxEntryOptions) {
  const [isMakingTask, setIsMakingTask] = useState(false);
  const makeSwitch = (isOpen: boolean) => () => {
    setIsMakingTask(isOpen);
  };
  const makeOutcome = (kind: 'note' | 'discarded') => () => void sort(item, { kind });
  return {
    isMakingTask,
    start: makeStart(item.text),
    leave: makeSwitch(false),
    saveTask: (details: TaskDetails) =>
      sort(item, { kind: 'task', task: { ...details, id: crypto.randomUUID() } }),
    actions: [
      { label: 'Make it a task', onPress: makeSwitch(true) },
      { label: 'Keep as a note', onPress: makeOutcome('note') },
      { label: 'Discard', onPress: makeOutcome('discarded') },
      {
        label: 'Skip for now',
        onPress: () => {
          skip(item);
        },
      },
    ],
  };
}
