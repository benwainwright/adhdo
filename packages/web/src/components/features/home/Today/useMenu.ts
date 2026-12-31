import {
  chooseMenu,
  findCurrentPlan,
  findLocalDate,
  listCandidates,
  type Clock,
  type Suggestion,
} from '@starter/core';
import { useEffect } from 'react';
import type { MenuSession } from '#src/data/home/useMenuSession.ts';
import type { Reminded } from '#src/data/home/useReminded.ts';
import { findRoom } from './find-room.ts';
import type { Answer, SavedAnswer, TodayActions, TodayData } from './today-actions.ts';

export interface MenuOptions {
  readonly data: TodayData;
  readonly answer: SavedAnswer;
  readonly clock: Clock;
  readonly freeMinutes?: number | undefined;
  readonly isLongDay?: boolean | undefined;
  readonly session: MenuSession;
  readonly reminded: Reminded;
  readonly actions: TodayActions;
}

function findEasier(energy: Answer['energy']) {
  if (energy === 'high') {
    return 'medium';
  }
  return energy === 'medium' ? 'low' : undefined;
}

function chooseSuggestions(options: MenuOptions) {
  const { data, answer, clock, freeMinutes, session, reminded } = options;
  const { energy, minutes } = answer;
  const today = findLocalDate(clock.now, clock.timeZone);
  const mode = findCurrentPlan(data.plan ?? null, today)?.mode;
  const memory = session.recall(answer.id);
  const isWornOut = options.isLongDay === true && energy === 'low';
  const { hasFinished, ...room } = findRoom({ memory, data, today, mode, minutes, isWornOut });
  const { menu, tooBig } = chooseMenu({
    ...room,
    candidates: listCandidates(data, clock).filter(({ id }) => id !== reminded.id),
    shown: [...new Set([...memory.ids, ...memory.finished.map(({ id }) => id)])],
    rejected: session.rejected,
    energy,
    freeMinutes,
  });
  const isOutOfIdeas = menu.length === 0 && !hasFinished;
  return {
    menu,
    today,
    hasFinished,
    isOutOfIdeas,
    isAllDone: menu.length === 0 && hasFinished,
    tooBig: isOutOfIdeas && tooBig?.source.kind === 'task' ? tooBig.source.task : undefined,
  };
}

const createMenuActions = ({ answer, session, actions }: MenuOptions) => {
  const easier = findEasier(answer.energy);
  return {
    takeEasier: easier && (() => void actions.answer({ ...answer, energy: easier })),
    showMore: () => {
      session.refresh(answer.id);
    },
    makeSkip: (id: string) => () => {
      session.reject(id);
    },
    makeHold:
      ({ id, estimateMinutes }: Pick<Suggestion, 'id' | 'estimateMinutes'>) =>
      () => {
        session.finish(answer.id, { id, minutes: estimateMinutes ?? 0 });
      },
  };
};

export function useMenu(options: MenuOptions) {
  const { id } = options.answer;
  const { remember } = options.session;
  const { hasFinished, ...suggestions } = chooseSuggestions(options);
  const { showMore, ...menuActions } = createMenuActions(options);
  const { menu } = suggestions;

  useEffect(() => {
    remember(
      id,
      menu.map((suggestion) => suggestion.id),
    );
  }, [id, menu, remember]);

  return { ...suggestions, ...menuActions, showMore: hasFinished ? showMore : undefined };
}
