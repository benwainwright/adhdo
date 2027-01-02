import { countDaysBetween, type Clock } from '#src/dates.ts';
import { findDayOpened } from '#src/work/allowed-days.ts';
import { findDeadlineRisks } from '#src/work/deadlines.ts';
import { findHeldDeadline } from '#src/work/dependencies.ts';
import { isMissingStep, type Project } from '#src/work/projects.ts';
import { findNextDate, isOpportunity, type Responsibility } from '#src/work/responsibilities.ts';
import { isPutOffTask } from '#src/work/stuck.ts';
import type { Task } from '#src/work/tasks.ts';
import { findDemands, isNeedingStart, listObstacleFactors } from './demands.ts';
import {
  describePlanSituation,
  describeSituation,
  isPlanned,
  isReady,
  type Situation,
} from './situation.ts';
import { summariseFactors, type Candidate, type Factor, type Workload } from './suggestions.ts';

const PLANNED_POINTS = 5;
const OPENED_POINTS = 4;
const DAYS_TO_SETTLE = 7;
const HOPED_POINTS = 3;
const DEADLINE_POINTS = 2.5;
const MATTERS_POINTS = 2;
const STEP_POINTS = 1.5;
const NEXT_STEP_POINTS = 1.25;
const NEW_POINTS = 1;
const PROJECT_POINTS = 1;
const PROJECT_MATTERS_POINTS = 1.25;
const NICE_TO_DO_POINTS = -1;
const DEADLINE_STEP_POINTS = 4;
const MOST_AGE_POINTS = 0.75;
const MOST_SMALL_AGE_POINTS = 1.75;
const SMALL_MINUTES = 30;
const DAYS_TO_FULL_AGE = 28;
const DAYS_IN_SIGHT = 30;
const MOST_NEGLECT = 2;
const NEXT_STEP_MINUTES = 5;

const isHopedFor = ({ hopedUntil }: Task, today: string) =>
  hopedUntil !== null && hopedUntil >= today;

function findOpenedPoints(task: Task, today: string) {
  const opened = findDayOpened(task);
  const days = opened === null ? DAYS_TO_SETTLE : Math.max(0, countDaysBetween(opened, today));
  return Math.max(0, 1 - days / DAYS_TO_SETTLE) * OPENED_POINTS;
}

const isInSight = ({ dueDate }: Task, today: string) =>
  dueDate !== null && countDaysBetween(today, dueDate) <= DAYS_IN_SIGHT;

const listPlannedFactors = (id: string, { planned }: Situation): Factor[] =>
  planned.has(id) ? [{ reason: 'planned', points: PLANNED_POINTS }] : [];

const isSmall = ({ effort, estimateMinutes }: Task) =>
  estimateMinutes === null ? effort === 'low' : estimateMinutes <= SMALL_MINUTES;

function findAgePoints(task: Task, { now }: Clock) {
  const days = countDaysBetween(task.createdAt, now.toISOString());
  const most = isSmall(task) ? MOST_SMALL_AGE_POINTS : MOST_AGE_POINTS;
  return (Math.min(days, DAYS_TO_FULL_AGE) / DAYS_TO_FULL_AGE) * most;
}

const isStepToDeadline = ({ id, parentId }: Task, { tasks, today }: Situation) =>
  [tasks.find((task) => task.id === parentId), findHeldDeadline({ id }, tasks)].some(
    (task) => task !== undefined && isInSight(task, today),
  );

function listProjectFactors(project: Pick<Project, 'importance'> | undefined): Factor[] {
  switch (project?.importance) {
    case 'high': {
      return [{ reason: 'project-matters', points: PROJECT_MATTERS_POINTS }];
    }
    case 'low': {
      return [{ reason: 'project-nice-to-do', points: NICE_TO_DO_POINTS }];
    }
    case 'normal':
    case undefined: {
      return [];
    }
  }
}

export function listTaskFactors(task: Task, situation: Situation): Factor[] {
  const { clock, today, projects } = situation;
  const earned: [boolean, Factor][] = [
    [isPlanned(task, situation), { reason: 'planned', points: PLANNED_POINTS }],
    [isHopedFor(task, today), { reason: 'hoped', points: HOPED_POINTS }],
    [isInSight(task, today), { reason: 'deadline', points: DEADLINE_POINTS }],
    [isStepToDeadline(task, situation), { reason: 'deadline-step', points: DEADLINE_STEP_POINTS }],
    [task.importance === 'high', { reason: 'matters', points: MATTERS_POINTS }],
    [task.importance === 'low', { reason: 'nice-to-do', points: NICE_TO_DO_POINTS }],
    [task.parentId !== null, { reason: 'step', points: STEP_POINTS }],
    [task.projectId !== null, { reason: 'project', points: PROJECT_POINTS }],
  ];
  return [
    ...earned.filter(([isEarned]) => isEarned).map(([, factor]) => factor),
    ...listProjectFactors(projects.find(({ id }) => id === task.projectId)),
    ...listObstacleFactors(task),
    { reason: 'opened', points: findOpenedPoints(task, today) },
    { reason: 'age', points: findAgePoints(task, clock) },
  ];
}

const findBundle = ({ id, projectId, parentId, obstacle }: Task) =>
  obstacle === 'dreaded' ? obstacle : (projectId ?? parentId ?? id);

const describeTaskCandidate = (task: Task, situation: Situation): Candidate => ({
  id: task.id,
  title: task.title,
  ...findDemands(task),
  source: { kind: 'task', task },
  group: task.projectId === null && task.parentId === null ? 'single' : 'project',
  bundle: findBundle(task),
  ...summariseFactors({ reason: 'ready', points: 0 }, listTaskFactors(task, situation)),
  ...(isNeedingStart(task) && { reason: 'needs-start' }),
});

function findNeglect(responsibility: Responsibility, today: string): Factor {
  const next = findNextDate(responsibility);
  if (next === null) {
    return { reason: 'new', points: NEW_POINTS };
  }
  const neglect = countDaysBetween(next, today) / responsibility.intervalDays;
  return { reason: 'interval', points: NEW_POINTS + Math.min(neglect, MOST_NEGLECT) };
}

function describeResponsibilityCandidate(
  responsibility: Responsibility,
  situation: Situation,
): Candidate {
  const { id, title, effort, estimateMinutes } = responsibility;
  return {
    id,
    title,
    effort,
    estimateMinutes,
    roomMinutes: estimateMinutes ?? 0,
    source: { kind: 'responsibility', responsibility },
    group: 'upkeep',
    bundle: id,
    ...summariseFactors(
      findNeglect(responsibility, situation.today),
      listPlannedFactors(id, situation),
    ),
  };
}

const describeProjectCandidate = (project: Project, situation: Situation): Candidate => ({
  id: project.id,
  title: project.title,
  effort: 'low',
  estimateMinutes: NEXT_STEP_MINUTES,
  roomMinutes: NEXT_STEP_MINUTES,
  source: { kind: 'project', project },
  group: 'project',
  bundle: project.id,
  reason: 'next-step',
  score: summariseFactors({ reason: 'next-step', points: NEXT_STEP_POINTS }, [
    ...listPlannedFactors(project.id, situation),
    ...listProjectFactors(project),
  ]).score,
});

function listReadyCandidates(situation: Situation) {
  const { tasks, projects, responsibilities } = situation;
  return [
    ...tasks
      .filter((task) => isReady(task, situation) && !isPutOffTask(task, situation))
      .map((task) => describeTaskCandidate(task, situation)),
    ...projects
      .filter((project) => isMissingStep(project, tasks))
      .map((project) => describeProjectCandidate(project, situation)),
    ...responsibilities
      .filter((responsibility) => isOpportunity(responsibility, situation.today))
      .map((responsibility) => describeResponsibilityCandidate(responsibility, situation)),
  ].toSorted((first, second) => second.score - first.score);
}

export const listPlanCandidates = (workload: Workload, clock: Clock) =>
  listReadyCandidates(describePlanSituation(workload, clock));

export function listCandidates(workload: Workload, clock: Clock) {
  const atRisk = new Set(findDeadlineRisks(workload, clock).map(({ id }) => id));
  const candidates = listReadyCandidates(describeSituation(workload, clock));
  return candidates.filter(({ id }) => !atRisk.has(id));
}
