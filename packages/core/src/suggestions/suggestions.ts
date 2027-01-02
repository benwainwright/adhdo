import type { WeeklyPlan } from '#src/planning/plans.ts';
import type { Project } from '#src/work/projects.ts';
import type { Responsibility } from '#src/work/responsibilities.ts';
import type { Task } from '#src/work/tasks.ts';

export interface Workload {
  readonly tasks: readonly Task[];
  readonly projects: readonly Project[];
  readonly responsibilities: readonly Responsibility[];
  readonly plan?: WeeklyPlan | null;
  readonly fullDays?: readonly string[];
}

export type Reason =
  | 'planned'
  | 'carried'
  | 'hoped'
  | 'opened'
  | 'deadline'
  | 'deadline-step'
  | 'matters'
  | 'nice-to-do'
  | 'step'
  | 'project'
  | 'project-matters'
  | 'project-nice-to-do'
  | 'uses-energy'
  | 'age'
  | 'ready'
  | 'interval'
  | 'new'
  | 'next-step'
  | 'needs-start'
  | 'tiring'
  | 'no-time'
  | 'dreaded';

export type SuggestionSource =
  | { readonly kind: 'task'; readonly task: Task }
  | { readonly kind: 'responsibility'; readonly responsibility: Responsibility }
  | { readonly kind: 'project'; readonly project: Project };

export interface Suggestion {
  readonly id: string;
  readonly title: string;
  readonly reason: Reason;
  readonly effort: Task['effort'];
  readonly estimateMinutes: number | null;
  readonly source: SuggestionSource;
}

export interface Candidate extends Suggestion {
  readonly group: 'single' | 'project' | 'upkeep';
  readonly bundle: string;
  readonly roomMinutes: number;
  readonly score: number;
}

export interface Factor {
  readonly reason: Reason;
  readonly points: number;
}

function addPoints(factors: readonly Factor[]) {
  let total = 0;
  for (const { points } of factors) {
    total += points;
  }
  return total;
}

export function summariseFactors(usual: Factor, others: readonly Factor[]) {
  const [{ reason } = usual] = others
    .filter(({ points }) => points > 0)
    .toSorted((first, second) => second.points - first.points);
  return { reason, score: addPoints([usual, ...others]) };
}
