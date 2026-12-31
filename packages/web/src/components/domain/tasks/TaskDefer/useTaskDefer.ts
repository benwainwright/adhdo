import { OBSTACLES, type Obstacle, type Task } from '@starter/core';
import { useState } from 'react';

const NOT_SAID = '';

export type Delay = (until: string, obstacle?: Obstacle | null) => void;

export function useTaskDefer({ timesDeferred, obstacle }: Task, delay: Delay) {
  const [reason, setReason] = useState<string>(obstacle ?? NOT_SAID);
  const isAsking = timesDeferred > 0;
  return {
    isAsking,
    reason,
    setReason,
    defer: (until: string) => {
      if (isAsking) {
        delay(until, OBSTACLES.find((each) => each === reason) ?? null);
      } else {
        delay(until);
      }
    },
  };
}
