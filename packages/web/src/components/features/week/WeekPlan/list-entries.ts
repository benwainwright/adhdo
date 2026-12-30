import {
  listPlanCandidates,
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

interface ProposalOptions {
  readonly data: WeekData;
  readonly mode: Mode;
  readonly freeDays: number | undefined;
}

const toEntry = (suggestion: Suggestion, clock: Clock): Entry => ({
  kind: suggestion.source.kind,
  id: suggestion.id,
  title: suggestion.title,
  text: describeSuggestion(suggestion, clock),
});

export const listProposed = ({ data, mode, freeDays }: ProposalOptions, clock: Clock) =>
  preparePlan({ workload: { ...data, plan: null }, mode, freeDays }, clock).map((each) =>
    toEntry(each, clock),
  );

export const listPlanned = (plan: WeeklyPlan, data: WeekData): Entry[] =>
  listPlannedItems(plan, { ...data, tasks: [...data.tasks, ...data.finished] }).map(
    ({ kind, id, title, isDone }) => ({ kind, id, title, text: isDone ? 'Done' : '' }),
  );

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
