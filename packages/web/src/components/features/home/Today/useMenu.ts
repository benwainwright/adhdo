import { chooseMenu, findLocalDate, listCandidates, type Clock } from '@starter/core';
import { useEffect } from 'react';
import type { MenuSession } from '#src/useMenuSession.ts';
import type { Answer, TodayActions, TodayData } from './today-actions.ts';

export interface MenuOptions {
  readonly data: TodayData;
  readonly answer: Answer;
  readonly clock: Clock;
  readonly session: MenuSession;
  readonly actions: TodayActions;
}

function findEasier(energy: Answer['energy']) {
  if (energy === 'high') {
    return 'medium';
  }
  return energy === 'medium' ? 'low' : undefined;
}

export function useMenu({ data, answer, clock, session, actions }: MenuOptions) {
  const { shown, rejected, remember } = session;
  const { menu, tooBig } = chooseMenu({
    candidates: listCandidates(data, clock),
    shown,
    rejected,
    energy: answer.energy,
    minutes: answer.minutes,
  });
  const easier = findEasier(answer.energy);

  useEffect(() => {
    remember(menu.map(({ id }) => id));
  }, [menu, remember]);

  return {
    menu,
    today: findLocalDate(clock.now, clock.timeZone),
    tooBig: menu.length === 0 && tooBig?.source.kind === 'task' ? tooBig.source.task : undefined,
    takeEasier: easier && (() => void actions.answer({ ...answer, energy: easier })),
    makeSkip: (id: string) => () => {
      session.reject(id);
    },
  };
}
