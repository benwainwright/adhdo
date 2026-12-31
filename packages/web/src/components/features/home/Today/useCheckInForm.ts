import { useState } from 'react';
import type { Outcome } from '#src/data/useCommands.ts';
import type { Answer } from './today-actions.ts';

export interface CheckInFormOptions {
  readonly today: string;
  readonly answer: Answer | undefined;
  readonly save: (answer: Answer) => Promise<Outcome>;
}

export function useCheckInForm({ today, answer, save }: CheckInFormOptions) {
  const [isChanging, setIsChanging] = useState(false);
  const [minutes, setMinutes] = useState(String(answer?.minutes ?? ''));
  const saveWith = (energy: Answer['energy'], time: string) => {
    const isTimed = energy !== 'rest' && time !== '';
    void save({ energy, minutes: isTimed ? Number(time) : null, on: today });
  };
  return {
    current: isChanging ? undefined : answer,
    minutes,
    setMinutes: (time: string) => {
      setMinutes(time);
      if (answer && answer.energy !== 'rest') {
        saveWith(answer.energy, time);
      }
    },
    startAgain: () => {
      setIsChanging(true);
    },
    choose: (energy: Answer['energy']) => () => {
      setIsChanging(false);
      saveWith(energy, minutes);
    },
  };
}
