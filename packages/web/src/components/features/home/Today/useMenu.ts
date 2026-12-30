import {
  chooseMenu,
  findCurrentPlan,
  findLocalDate,
  findMenuSize,
  listCandidates,
  type Clock,
} from '@starter/core';
import { useEffect } from 'react';
import type { MenuSession } from '#src/useMenuSession.ts';
import type { Answer, TodayActions, TodayData } from './today-actions.ts';

export interface MenuOptions {
  readonly data: TodayData;
  readonly answer: Answer;
  readonly clock: Clock;
  readonly freeMinutes?: number | undefined;
  readonly session: MenuSession;
  readonly actions: TodayActions;
}

function findEasier(energy: Answer['energy']) {
  if (energy === 'high') {
    return 'medium';
  }
  return energy === 'medium' ? 'low' : undefined;
}

export function useMenu({ data, answer, clock, freeMinutes, session, actions }: MenuOptions) {
  const { findShown, rejected, remember } = session;
  const today = findLocalDate(clock.now, clock.timeZone);
  const plan = findCurrentPlan(data.plan ?? null, today);
  const { menu, tooBig } = chooseMenu({
    candidates: listCandidates(data, clock),
    shown: findShown(answer),
    rejected,
    most: findMenuSize(plan?.mode),
    energy: answer.energy,
    minutes: answer.minutes,
    freeMinutes,
  });
  const easier = findEasier(answer.energy);

  useEffect(() => {
    remember(
      answer,
      menu.map(({ id }) => id),
    );
  }, [answer, menu, remember]);

  return {
    menu,
    today,
    tooBig: menu.length === 0 && tooBig?.source.kind === 'task' ? tooBig.source.task : undefined,
    takeEasier: easier && (() => void actions.answer({ ...answer, energy: easier })),
    makeSkip: (id: string) => () => {
      session.reject(id);
    },
  };
}
