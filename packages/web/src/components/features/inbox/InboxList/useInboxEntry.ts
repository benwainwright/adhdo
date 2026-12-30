import {
  LONGEST_TITLE,
  type InboxItem,
  type InboxOutcome,
  type NewResponsibility,
  type ProjectDetails,
  type TaskDetails,
} from '@starter/core';
import { usePanels } from '#src/usePanels.ts';

type SortItem = (outcome: InboxOutcome) => Promise<'saved' | 'failed'>;

export type Sort = (item: InboxItem, outcome: InboxOutcome) => ReturnType<SortItem>;

export interface InboxEntryOptions {
  readonly item: InboxItem;
  readonly sort: Sort;
  readonly skip: (item: InboxItem) => void;
}

function makeStarts(text: string) {
  const title = text.replace(/\n.*/su, '').slice(0, LONGEST_TITLE);
  const rest = title === text ? '' : text;
  return {
    task: { title, notes: rest },
    project: { title, outcome: rest },
    responsibility: { title },
  };
}

const makeSaves = (sortItem: SortItem) => ({
  saveTask: (details: TaskDetails) =>
    sortItem({ kind: 'task', task: { ...details, id: crypto.randomUUID() } }),
  saveProject: (details: ProjectDetails) =>
    sortItem({ kind: 'project', project: { ...details, id: crypto.randomUUID() } }),
  saveResponsibility: (details: Omit<NewResponsibility, 'id'>) =>
    sortItem({
      kind: 'responsibility',
      responsibility: { ...details, id: crypto.randomUUID() },
    }),
});

export function useInboxEntry({ item, sort, skip }: InboxEntryOptions) {
  const { panel, leave, switchTo } = usePanels<'more' | 'task' | 'project' | 'responsibility'>();
  const makeOutcome = (kind: 'note' | 'discarded') => () => void sort(item, { kind });
  const skipItem = () => {
    skip(item);
  };
  return {
    panel,
    leave,
    starts: makeStarts(item.text),
    ...makeSaves((outcome) => sort(item, outcome)),
    actions: [
      { label: 'Make it a task', onPress: switchTo('task') },
      { label: 'Keep as a note', onPress: makeOutcome('note') },
      { label: 'Discard', onPress: makeOutcome('discarded') },
      { label: 'Skip for now', onPress: skipItem },
      { label: 'More', onPress: switchTo('more') },
    ],
    more: [
      { label: 'Make it a project', onPress: switchTo('project') },
      { label: 'Make it a responsibility', onPress: switchTo('responsibility') },
    ],
  };
}
