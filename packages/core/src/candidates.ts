import { countDaysBetween, findLocalDate } from './dates.ts';
import { findDeadlineRisks, isOpenTask } from './deadlines.ts';
import { findCurrentPlan } from './plans.ts';
import { isMissingStep, type Project } from './projects.ts';
import { findNextDate, isOpportunity, type Responsibility } from './responsibilities.ts';
import { summariseFactors, type Candidate, type Factor, type Workload } from './suggestions.ts';
import type { Clock, Task } from './tasks.ts';

const PLANNED_POINTS = 5;
const HOPED_POINTS = 3;
const DEADLINE_POINTS = 2.5;
const MATTERS_POINTS = 2;
const STEP_POINTS = 1.5;
const NEXT_STEP_POINTS = 1.25;
const NEW_POINTS = 1;
const PROJECT_POINTS = 1;
const MOST_AGE_POINTS = 0.75;
const DAYS_TO_FULL_AGE = 28;
const DAYS_IN_SIGHT = 30;
const MOST_NEGLECT = 2;
const NEXT_STEP_MINUTES = 5;

interface Situation extends Workload {
  readonly clock: Clock;
  readonly today: string;
  readonly planned: ReadonlySet<string>;
}

const isHopedFor = ({ hopedFrom, hopedUntil }: Task, today: string) =>
  (hopedFrom !== null || hopedUntil !== null) && (hopedUntil === null || hopedUntil >= today);

const isInSight = ({ dueDate }: Task, today: string) =>
  dueDate !== null && countDaysBetween(today, dueDate) <= DAYS_IN_SIGHT;

const isPlanned = ({ id, projectId, parentId }: Task, planned: ReadonlySet<string>) =>
  [id, projectId, parentId].some((each) => each !== null && planned.has(each));

const listPlannedFactors = (id: string, { planned }: Situation): Factor[] =>
  planned.has(id) ? [{ reason: 'planned', points: PLANNED_POINTS }] : [];

function findAgePoints({ createdAt }: Task, { now }: Clock) {
  const days = countDaysBetween(createdAt, now.toISOString());
  return (Math.min(days, DAYS_TO_FULL_AGE) / DAYS_TO_FULL_AGE) * MOST_AGE_POINTS;
}

function listFactors(task: Task, { clock, today, planned }: Situation): Factor[] {
  const earned: [boolean, Factor][] = [
    [isPlanned(task, planned), { reason: 'planned', points: PLANNED_POINTS }],
    [isHopedFor(task, today), { reason: 'hoped', points: HOPED_POINTS }],
    [isInSight(task, today), { reason: 'deadline', points: DEADLINE_POINTS }],
    [task.importance === 'high', { reason: 'matters', points: MATTERS_POINTS }],
    [task.parentId !== null, { reason: 'step', points: STEP_POINTS }],
    [task.projectId !== null, { reason: 'project', points: PROJECT_POINTS }],
  ];
  return [
    ...earned.filter(([isEarned]) => isEarned).map(([, factor]) => factor),
    { reason: 'age', points: findAgePoints(task, clock) },
  ];
}

function isRestingUntilLater({ status, deferredUntil, hopedFrom }: Task, today: string) {
  const isLater = [deferredUntil, hopedFrom].some((date) => date !== null && date > today);
  return status !== 'available' || isLater;
}

function isReady(task: Task, { tasks, projects, today }: Situation) {
  const parent = tasks.find(({ id }) => id === task.parentId);
  const project = projects.find(({ id }) => id === task.projectId);
  return (
    !isRestingUntilLater(task, today) &&
    (parent === undefined || !isRestingUntilLater(parent, today)) &&
    (project === undefined || project.status === 'active') &&
    tasks.every((other) => other.parentId !== task.id || !isOpenTask(other))
  );
}

const describeTaskCandidate = (task: Task, situation: Situation): Candidate => ({
  id: task.id,
  title: task.title,
  effort: task.effort,
  estimateMinutes: task.estimateMinutes,
  source: { kind: 'task', task },
  group: task.projectId === null && task.parentId === null ? 'single' : 'project',
  bundle: task.projectId ?? task.parentId ?? task.id,
  ...summariseFactors(
    { reason: 'ready', points: task.importance === 'low' ? -1 : 0 },
    listFactors(task, situation),
  ),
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
  source: { kind: 'project', project },
  group: 'project',
  bundle: project.id,
  reason: 'next-step',
  score: summariseFactors(
    { reason: 'next-step', points: NEXT_STEP_POINTS },
    listPlannedFactors(project.id, situation),
  ).score,
});

function describeSituation(workload: Workload, clock: Clock): Situation {
  const today = findLocalDate(clock.now, clock.timeZone);
  const objectives = findCurrentPlan(workload.plan ?? null, today)?.objectives ?? [];
  return { ...workload, clock, today, planned: new Set(objectives.map(({ id }) => id)) };
}

export function listCandidates(workload: Workload, clock: Clock) {
  const { tasks, projects, responsibilities } = workload;
  const situation = describeSituation(workload, clock);
  const atRisk = new Set(findDeadlineRisks(tasks, clock).map(({ id }) => id));
  return [
    ...tasks
      .filter((task) => !atRisk.has(task.id) && isReady(task, situation))
      .map((task) => describeTaskCandidate(task, situation)),
    ...projects
      .filter((project) => isMissingStep(project, tasks))
      .map((project) => describeProjectCandidate(project, situation)),
    ...responsibilities
      .filter((responsibility) => isOpportunity(responsibility, situation.today))
      .map((responsibility) => describeResponsibilityCandidate(responsibility, situation)),
  ].toSorted((first, second) => second.score - first.score);
}
