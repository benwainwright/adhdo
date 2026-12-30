import {
  listCandidates,
  listPlannedItems,
  listStuck,
  preparePlan,
  type Clock,
  type Mode,
  type Objective,
  type Suggestion,
  type Task,
  type WeeklyPlan,
  type Workload,
} from '@starter/core';
import { describeSuggestion } from '#src/components/domain/tasks/describe-suggestion.ts';

export interface Entry extends Objective {
  readonly title: string;
  readonly text: string;
}

export interface WeekData extends Workload {
  readonly finished: readonly Task[];
}

const toEntry = (suggestion: Suggestion, clock: Clock): Entry => ({
  kind: suggestion.source.kind,
  id: suggestion.id,
  title: suggestion.title,
  text: describeSuggestion(suggestion, clock),
});

export const listProposed = (
  { data, mode }: { readonly data: WeekData; readonly mode: Mode },
  clock: Clock,
) =>
  preparePlan({ workload: { ...data, plan: null }, mode }, clock).map((each) =>
    toEntry(each, clock),
  );

export const listPlanned = (plan: WeeklyPlan, data: WeekData): Entry[] =>
  listPlannedItems(plan, { ...data, tasks: [...data.tasks, ...data.finished] }).map(
    ({ kind, id, title, isDone }) => ({ kind, id, title, text: isDone ? 'Done' : '' }),
  );

const listStuckTasks = (data: WeekData, clock: Clock): Entry[] =>
  listStuck({ ...data, plan: null }, clock)
    .filter(({ kind }) => kind === 'task')
    .map(({ kind, id, title }) => ({ kind, id, title, text: 'Been here a while' }));

export function listChoices(data: WeekData, clock: Clock): Entry[] {
  const candidates = [
    ...listCandidates({ ...data, plan: null }, clock).map((each) => toEntry(each, clock)),
    ...listStuckTasks(data, clock),
  ];
  const offered = new Set(candidates.map(({ id }) => id));
  const projects = data.projects
    .filter(({ id, status }) => status === 'active' && !offered.has(id))
    .map(({ id, title }) => ({ kind: 'project' as const, id, title, text: 'Any step of it' }));
  return [...candidates, ...projects];
}
