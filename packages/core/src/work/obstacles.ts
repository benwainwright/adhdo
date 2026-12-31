import { z } from 'zod';

export const OBSTACLES = ['too-big', 'unclear', 'tiring', 'no-time', 'dreaded'] as const;
export const obstacle = z.enum(OBSTACLES);
export type Obstacle = z.infer<typeof obstacle>;

interface ObstacleChange {
  readonly kind: string;
  readonly obstacle?: Obstacle | null | undefined;
}

export function findObstacle(current: Obstacle | null, change: ObstacleChange) {
  if (change.obstacle !== undefined) {
    return change.obstacle;
  }
  return change.kind === 'keep' ? null : current;
}
