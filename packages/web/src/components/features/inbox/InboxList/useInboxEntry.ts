import {
  LONGEST_TITLE,
  taskDetails,
  type InboxItem,
  type InboxOutcome,
  type NewResponsibility,
  type TaskDetails,
} from '@starter/core';
import { useNavigate } from 'react-router';
import { DELETE } from '#src/components/core/ButtonRow/delete-look.ts';
import type { Outcome } from '#src/data/useCommands.ts';
import { usePanels } from '#src/hooks/usePanels.ts';
import type { ProjectDraft, TaskDraft } from '#src/lib/drafts.ts';
import { TASK_SIZES } from './task-sizes.ts';

export type Sort = (item: InboxItem, outcome: InboxOutcome) => Promise<Outcome>;

export interface InboxEntryOptions {
  readonly item: InboxItem;
  readonly sort: Sort;
  readonly skip: (item: InboxItem) => void;
}

type TaskSize = Pick<TaskDetails, 'estimateMinutes' | 'effort'>;

function makeStarts({ id, text }: InboxItem) {
  const title = text.replace(/\n.*/su, '').slice(0, LONGEST_TITLE);
  const rest = title === text ? '' : text;
  return {
    task: { title, notes: rest, inboxId: id } satisfies TaskDraft,
    project: { title, outcome: rest, inboxId: id } satisfies ProjectDraft,
    responsibility: { title },
  };
}

const makeSaves = (sortItem: (outcome: InboxOutcome) => Promise<Outcome>) => ({
  saveTask: (details: TaskDetails) =>
    sortItem({ kind: 'task', task: { ...details, id: crypto.randomUUID() } }),
  saveResponsibility: (details: Omit<NewResponsibility, 'id'>) =>
    sortItem({
      kind: 'responsibility',
      responsibility: { ...details, id: crypto.randomUUID() },
    }),
});

const listSizes = (save: (size: TaskSize) => unknown) =>
  TASK_SIZES.map(({ label, icon, ...size }) => ({ label, icon, onPress: () => void save(size) }));

function useEntryMenu(starts: ReturnType<typeof makeStarts>) {
  const openPage = useNavigate();
  const { panel, leave, switchTo } = usePanels<'responsibility'>();
  const makeVisit = (path: string, state: TaskDraft | ProjectDraft) => () =>
    void openPage(path, { state });
  return {
    panel,
    leave,
    menu: [
      { label: 'Make it a task with details', onPress: makeVisit('/tasks/new', starts.task) },
      { label: 'Make it a project', onPress: makeVisit('/projects/new', starts.project) },
      { label: 'Make it a responsibility', onPress: switchTo('responsibility') },
    ],
  };
}

export function useInboxEntry({ item, sort, skip }: InboxEntryOptions) {
  const starts = makeStarts(item);
  const { saveTask, saveResponsibility } = makeSaves((outcome) => sort(item, outcome));
  const makeOutcome = (kind: 'note' | 'discarded') => () => void sort(item, { kind });
  const skipItem = () => {
    skip(item);
  };
  return {
    ...useEntryMenu(starts),
    start: starts.responsibility,
    saveResponsibility,
    sizes: listSizes((size) => saveTask(taskDetails.parse({ ...starts.task, ...size }))),
    actions: [
      { label: 'Keep as a note', onPress: makeOutcome('note') },
      { label: 'Skip for now', onPress: skipItem },
      { ...DELETE, onPress: makeOutcome('discarded') },
    ],
  };
}
