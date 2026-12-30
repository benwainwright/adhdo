import { countDaysBetween, findLocalDate } from './dates.ts';
import { findDeadlineRisks, isOpenTask } from './deadlines.ts';
import { isMissingStep, type Project } from './projects.ts';
import { findNextDate, isOpportunity, type Responsibility } from './responsibilities.ts';
import { summariseFactors, type Candidate, type Factor, type Workload } from './suggestions.ts';
import type { Clock, Task } from './tasks.ts';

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

const isHopedFor = ({ hopedFrom, hopedUntil }: Task, today: string) =>
  (hopedFrom !== null || hopedUntil !== null) && (hopedUntil === null || hopedUntil >= today);

const isInSight = ({ dueDate }: Task, today: string) =>
  dueDate !== null && countDaysBetween(today, dueDate) <= DAYS_IN_SIGHT;

function findAgePoints({ createdAt }: Task, { now }: Clock) {
  const days = countDaysBetween(createdAt, now.toISOString());
  return (Math.min(days, DAYS_TO_FULL_AGE) / DAYS_TO_FULL_AGE) * MOST_AGE_POINTS;
}

function listFactors(task: Task, clock: Clock): Factor[] {
  const today = findLocalDate(clock.now, clock.timeZone);
  const earned: [boolean, Factor][] = [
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

function isReady(task: Task, { tasks, projects, today }: Workload & { readonly today: string }) {
  const parent = tasks.find(({ id }) => id === task.parentId);
  const project = projects.find(({ id }) => id === task.projectId);
  return (
    !isRestingUntilLater(task, today) &&
    (parent === undefined || !isRestingUntilLater(parent, today)) &&
    (project === undefined || project.status === 'active') &&
    tasks.every((other) => other.parentId !== task.id || !isOpenTask(other))
  );
}

const describeTaskCandidate = (task: Task, clock: Clock): Candidate => ({
  id: task.id,
  title: task.title,
  effort: task.effort,
  estimateMinutes: task.estimateMinutes,
  source: { kind: 'task', task },
  group: task.projectId === null && task.parentId === null ? 'single' : 'project',
  bundle: task.projectId ?? task.parentId ?? task.id,
  ...summariseFactors(
    { reason: 'ready', points: task.importance === 'low' ? -1 : 0 },
    listFactors(task, clock),
  ),
});

function describeResponsibilityCandidate(responsibility: Responsibility, today: string): Candidate {
  const { id, title, effort, estimateMinutes, intervalDays } = responsibility;
  const next = findNextDate(responsibility);
  const neglect = next === null ? 0 : countDaysBetween(next, today) / intervalDays;
  return {
    id,
    title,
    effort,
    estimateMinutes,
    source: { kind: 'responsibility', responsibility },
    group: 'upkeep',
    bundle: id,
    reason: next === null ? 'new' : 'interval',
    score: NEW_POINTS + Math.min(neglect, MOST_NEGLECT),
  };
}

const describeProjectCandidate = (project: Project): Candidate => ({
  id: project.id,
  title: project.title,
  effort: 'low',
  estimateMinutes: NEXT_STEP_MINUTES,
  source: { kind: 'project', project },
  group: 'project',
  bundle: project.id,
  ...summariseFactors({ reason: 'next-step', points: NEXT_STEP_POINTS }, []),
});

export function listCandidates(workload: Workload, clock: Clock) {
  const { tasks, projects, responsibilities } = workload;
  const today = findLocalDate(clock.now, clock.timeZone);
  const atRisk = new Set(findDeadlineRisks(tasks, clock).map(({ id }) => id));
  return [
    ...tasks
      .filter((task) => !atRisk.has(task.id) && isReady(task, { ...workload, today }))
      .map((task) => describeTaskCandidate(task, clock)),
    ...projects
      .filter((project) => isMissingStep(project, tasks))
      .map((project) => describeProjectCandidate(project)),
    ...responsibilities
      .filter((responsibility) => isOpportunity(responsibility, today))
      .map((responsibility) => describeResponsibilityCandidate(responsibility, today)),
  ].toSorted((first, second) => second.score - first.score);
}
