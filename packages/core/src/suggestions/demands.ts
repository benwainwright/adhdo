import type { Obstacle } from '#src/work/obstacles.ts';
import { FIRST_STEP_MINUTES, type Task } from '#src/work/tasks.ts';
import type { Candidate, Factor } from './suggestions.ts';

const GOOD_WHILE_MINUTES = 60;
const DREADED_POINTS = 1;
const SUITS_POINTS = 0.5;

type Demands = Pick<Candidate, 'effort' | 'estimateMinutes' | 'roomMinutes'>;

const FACTORS = new Map<Obstacle, Factor>([
  ['tiring', { reason: 'tiring', points: SUITS_POINTS }],
  ['no-time', { reason: 'no-time', points: SUITS_POINTS }],
  ['dreaded', { reason: 'dreaded', points: DREADED_POINTS }],
]);

const FIRST_STEP: Demands = {
  effort: 'low',
  estimateMinutes: FIRST_STEP_MINUTES,
  roomMinutes: FIRST_STEP_MINUTES,
};

const isDemanding = (effort: Task['effort']) => effort === 'medium' || effort === 'high';

export const isNeedingStart = ({ obstacle }: Pick<Task, 'obstacle'>) =>
  obstacle === 'too-big' || obstacle === 'unclear';

export function findDemands(task: Pick<Task, 'obstacle' | 'effort' | 'estimateMinutes'>): Demands {
  const { obstacle, effort, estimateMinutes } = task;
  const roomMinutes = estimateMinutes ?? 0;
  switch (obstacle) {
    case 'too-big':
    case 'unclear': {
      return FIRST_STEP;
    }
    case 'tiring': {
      return { effort: isDemanding(effort) ? 'high' : 'medium', estimateMinutes, roomMinutes };
    }
    case 'dreaded': {
      return { effort: isDemanding(effort) ? effort : 'medium', estimateMinutes, roomMinutes };
    }
    case 'no-time': {
      return { effort, estimateMinutes, roomMinutes: Math.max(roomMinutes, GOOD_WHILE_MINUTES) };
    }
    case null: {
      return { effort, estimateMinutes, roomMinutes };
    }
  }
}

export function listObstacleFactors({ obstacle }: Pick<Task, 'obstacle'>): readonly Factor[] {
  const factor = obstacle === null ? undefined : FACTORS.get(obstacle);
  return factor === undefined ? [] : [factor];
}
