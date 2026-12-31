import { findLocalDate, type Clock } from '#src/dates.ts';
import { listPlanCandidates } from '#src/suggestions/candidates.ts';
import { buildMenu, isWithinCapacity, LONGEST_MENU } from '#src/suggestions/menu.ts';
import type { Candidate, Suggestion, Workload } from '#src/suggestions/suggestions.ts';
import { findDeadlineRisks } from '#src/work/deadlines.ts';
import { findPlanWeek, findSunday, MOST_OBJECTIVES, type Mode } from './plans.ts';

const RECOVERY_SIZE = 2;
const STEADY_SIZE = 4;
const MOMENTUM_SIZE = 6;
const MOMENTUM_THINGS_A_DAY = 2;

export const findMenuSize = (mode: Mode | undefined) =>
  mode === 'recovery' ? RECOVERY_SIZE : LONGEST_MENU;

function findUsualSize(mode: Mode) {
  if (mode === 'recovery') {
    return RECOVERY_SIZE;
  }
  return mode === 'steady' ? STEADY_SIZE : MOMENTUM_SIZE;
}

const findRoomInDays = (mode: Mode, freeDays: number) =>
  freeDays * (mode === 'momentum' ? MOMENTUM_THINGS_A_DAY : 1);

export const isKeptSmall = (mode: Mode, freeDays: number | undefined) =>
  freeDays !== undefined && findRoomInDays(mode, freeDays) < findUsualSize(mode);

export const findPlanSize = (mode: Mode, freeDays = Infinity) =>
  Math.min(findUsualSize(mode), findRoomInDays(mode, freeDays));

const isDueBy = ({ source }: Suggestion, date: string) =>
  source.kind === 'task' && source.task.dueDate !== null && source.task.dueDate <= date;

const isCarried = ({ id, source }: Candidate, carried: readonly string[]) =>
  [id, ...(source.kind === 'task' ? [source.task.projectId, source.task.parentId] : [])].some(
    (each) => each !== null && carried.includes(each),
  );

function addCarried(due: readonly Candidate[], candidates: readonly Candidate[]) {
  const chosen = [...due];
  for (const candidate of candidates) {
    if (chosen.every(({ bundle }) => bundle !== candidate.bundle)) {
      chosen.push({ ...candidate, reason: 'carried' });
    }
  }
  return chosen;
}

interface PlanOptions {
  readonly workload: Workload;
  readonly mode: Mode;
  readonly freeDays?: number | undefined;
  readonly most?: number | undefined;
  readonly carried?: readonly string[] | undefined;
}

export function preparePlan(
  { workload, mode, freeDays, most = Infinity, carried = [] }: PlanOptions,
  clock: Clock,
): readonly Suggestion[] {
  const capacity = { energy: mode === 'recovery' ? 'low' : 'high', minutes: null } as const;
  const lastDay = findSunday(findPlanWeek(findLocalDate(clock.now, clock.timeZone)));
  const atRisk = new Set(findDeadlineRisks(workload, clock).map(({ id }) => id));
  const candidates = listPlanCandidates(workload, clock);
  const due = candidates.filter(
    (candidate) => atRisk.has(candidate.id) || isDueBy(candidate, lastDay),
  );
  const wanted = candidates.filter((candidate) => isCarried(candidate, carried));
  const ranked = candidates.filter((candidate) => isWithinCapacity(candidate, capacity));
  return buildMenu(addCarried(due, wanted).slice(0, MOST_OBJECTIVES), {
    ranked,
    most: Math.min(findPlanSize(mode, freeDays), most),
  });
}
