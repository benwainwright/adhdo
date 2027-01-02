import type { Clock } from '#src/dates.ts';
import { findDeadlineRisks } from '#src/work/deadlines.ts';
import { isPutOffTask } from '#src/work/stuck.ts';
import type { Task } from '#src/work/tasks.ts';
import { listTaskFactors } from './candidates.ts';
import { findDemands } from './demands.ts';
import { findEnergyFactor } from './menu.ts';
import { describeSituation, findHold, type Hold, type Situation } from './situation.ts';
import type { Factor, Workload } from './suggestions.ts';

const HUNDREDTHS = 100;

export interface TaskScore {
  readonly total: number;
  readonly parts: readonly Factor[];
  readonly hold: Hold | null;
}

export interface Circumstances {
  readonly workload: Workload;
  readonly clock: Clock;
}

const toHundredths = (points: number) => Math.round(points * HUNDREDTHS);

function addRoundedPoints(parts: readonly Factor[]) {
  let total = 0;
  for (const { points } of parts) {
    total += toHundredths(points);
  }
  return total / HUNDREDTHS;
}

const listParts = (task: Task, situation: Situation): readonly Factor[] =>
  [...listTaskFactors(task, situation), findEnergyFactor(findDemands(task))]
    .map(({ reason, points }) => ({ reason, points: toHundredths(points) / HUNDREDTHS }))
    .filter(({ points }) => points !== 0)
    .toSorted((first, second) => second.points - first.points);

function findReasonToHold(task: Task, situation: Situation): Hold | null {
  if (findDeadlineRisks(situation, situation.clock).some(({ id }) => id === task.id)) {
    return 'deadline-risk';
  }
  return isPutOffTask(task, situation) ? 'put-off' : findHold(task, situation);
}

export function describeTaskScore(task: Task, { workload, clock }: Circumstances): TaskScore {
  const situation = describeSituation(workload, clock);
  const parts = listParts(task, situation);
  return { total: addRoundedPoints(parts), parts, hold: findReasonToHold(task, situation) };
}
