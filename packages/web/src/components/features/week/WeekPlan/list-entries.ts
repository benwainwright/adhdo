import {
  listPlanCandidates,
  listPlannedItems,
  listStuck,
  preparePlan,
  type Clock,
  type Mode,
  type Objective,
  type PlannedItem,
  type Suggestion,
  type WeeklyPlan,
} from '@starter/core';
import { describeSuggestion } from '#src/components/domain/tasks/describe-suggestion.ts';
import type { WeekData } from '#src/data/week/useWeekData.ts';

export interface Entry extends Objective {
  readonly title: string;
  readonly text: string;
}

interface ProposalOptions {
  readonly data: WeekData;
  readonly mode: Mode;
  readonly freeDays: number | undefined;
  readonly most?: number | undefined;
  readonly carried?: readonly string[] | undefined;
}

const DONE = 'Done';

const toEntry = (suggestion: Suggestion, clock: Clock): Entry => ({
  kind: suggestion.source.kind,
  id: suggestion.id,
  title: suggestion.title,
  text: describeSuggestion(suggestion, clock),
});

export const listProposed = ({ data, ...options }: ProposalOptions, clock: Clock) =>
  preparePlan({ workload: { ...data, plan: null }, ...options }, clock).map((each) =>
    toEntry(each, clock),
  );

function describeState({ isDone, hasMoved }: PlannedItem) {
  if (isDone) {
    return DONE;
  }
  return hasMoved ? 'Moving' : '';
}

export const listPlanned = (plan: WeeklyPlan, data: WeekData): Entry[] =>
  listPlannedItems(plan, { ...data, tasks: [...data.tasks, ...data.finished] }).map((item) => ({
    kind: item.kind,
    id: item.id,
    title: item.title,
    text: describeState(item),
  }));

export const countStillToDo = (entries: readonly Entry[]) =>
  entries.filter(({ text }) => text !== DONE).length;

export function keepExisting(entries: readonly Entry[], data: WeekData) {
  const all = [...data.tasks, ...data.finished, ...data.projects, ...data.responsibilities];
  const existing = new Set(all.filter(({ status }) => status !== 'archived').map(({ id }) => id));
  return entries.filter(({ id }) => existing.has(id));
}

const listPutOffTasks = (data: WeekData, clock: Clock): Entry[] =>
  listStuck({ ...data, plan: null }, clock)
    .filter((item) => item.kind === 'task' && item.isPutOff)
    .map(({ kind, id, title }) => ({ kind, id, title, text: 'Keeps getting put off' }));

export function listChoices(data: WeekData, clock: Clock): Entry[] {
  const candidates = [
    ...listPlanCandidates({ ...data, plan: null }, clock).map((each) => toEntry(each, clock)),
    ...listPutOffTasks(data, clock),
  ];
  const offered = new Set(candidates.map(({ id }) => id));
  const projects = data.projects
    .filter(({ id, status }) => status === 'active' && !offered.has(id))
    .map(({ id, title }) => ({ kind: 'project' as const, id, title, text: 'Any step of it' }));
  return [...candidates, ...projects];
}
