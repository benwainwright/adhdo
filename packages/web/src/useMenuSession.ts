import type { NewCheckIn } from '@starter/core';
import { useState } from 'react';

type Answer = Pick<NewCheckIn, 'energy' | 'minutes'>;

interface Shown {
  readonly answer: string;
  readonly ids: readonly string[];
}

const NOTHING_SHOWN: readonly string[] = [];

const identifyAnswer = ({ energy, minutes }: Answer) => `${energy} ${String(minutes)}`;

const isSame = (first: Shown, second: Shown) =>
  first.answer === second.answer && first.ids.join(' ') === second.ids.join(' ');

export function useMenuSession() {
  const [shown, setShown] = useState<Shown>({ answer: '', ids: NOTHING_SHOWN });
  const [rejected, setRejected] = useState<readonly string[]>([]);
  return {
    rejected,
    findShown: (answer: Answer) =>
      shown.answer === identifyAnswer(answer) ? shown.ids : NOTHING_SHOWN,
    remember: (answer: Answer, ids: readonly string[]) => {
      const next = { answer: identifyAnswer(answer), ids };
      setShown((current) => (isSame(current, next) ? current : next));
    },
    reject: (id: string) => {
      setRejected((current) => [...current, id]);
    },
  };
}

export type MenuSession = ReturnType<typeof useMenuSession>;
