import { useState } from 'react';
import type { Answer } from './today-actions.ts';

export interface CheckInFormOptions {
  readonly today: string;
  readonly answer: Answer | undefined;
  readonly save: (answer: Answer) => Promise<'saved' | 'failed'>;
}

export function useCheckInForm({ today, answer, save }: CheckInFormOptions) {
  const [isChanging, setIsChanging] = useState(false);
  const [minutes, setMinutes] = useState(String(answer?.minutes ?? ''));
  return {
    current: isChanging ? undefined : answer,
    minutes,
    setMinutes,
    startAgain: () => {
      setIsChanging(true);
    },
    choose: (energy: Answer['energy']) => () => {
      setIsChanging(false);
      const isTimed = energy !== 'rest' && minutes !== '';
      void save({ energy, minutes: isTimed ? Number(minutes) : null, on: today });
    },
  };
}
