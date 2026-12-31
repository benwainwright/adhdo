import {
  LONGEST_TITLE,
  taskDetails,
  type InboxItem,
  type InboxOutcome,
  type NewResponsibility,
  type ProjectDetails,
  type TaskDetails,
} from '@starter/core';
import { DELETE } from '#src/components/core/ButtonRow/delete-look.ts';
import { MORE } from '#src/components/core/ButtonRow/more-look.ts';
import type { Outcome } from '#src/data/useCommands.ts';
import { usePanels } from '#src/hooks/usePanels.ts';
import { TASK_SIZES } from './task-sizes.ts';

type SortItem = (outcome: InboxOutcome) => Promise<Outcome>;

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

const listSizes = (save: (size: Pick<TaskDetails, 'estimateMinutes' | 'effort'>) => unknown) =>
  TASK_SIZES.map(({ label, icon, ...size }) => ({ label, icon, onPress: () => void save(size) }));

export function useInboxEntry({ item, sort, skip }: InboxEntryOptions) {
  const { panel, leave, switchTo } = usePanels<'more' | 'task' | 'project' | 'responsibility'>();
  const makeOutcome = (kind: 'note' | 'discarded') => () => void sort(item, { kind });
  const skipItem = () => {
    leave();
    skip(item);
  };
  const starts = makeStarts(item.text);
  const saves = makeSaves((outcome) => sort(item, outcome));
  return {
    panel,
    leave,
    starts,
    ...saves,
    sizes: listSizes((size) => saves.saveTask(taskDetails.parse({ ...starts.task, ...size }))),
    actions: [
      { label: 'Keep as a note', onPress: makeOutcome('note') },
      { label: 'Skip for now', onPress: skipItem },
    ],
    aside: [
      { ...DELETE, hidesLabel: 'always' as const, onPress: makeOutcome('discarded') },
      { ...MORE, isExpanded: panel === 'more', onPress: switchTo('more') },
    ],
    more: [
      { label: 'Make it a task with details', onPress: switchTo('task') },
      { label: 'Make it a project', onPress: switchTo('project') },
      { label: 'Make it a responsibility', onPress: switchTo('responsibility') },
    ],
  };
}
