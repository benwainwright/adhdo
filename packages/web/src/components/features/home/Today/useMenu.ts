import {
  chooseMenu,
  findCurrentPlan,
  findLocalDate,
  listCandidates,
  type Clock,
  type Suggestion,
} from '@starter/core';
import { useEffect } from 'react';
import type { MenuMemory } from '#src/data/home/menu-memory.ts';
import type { MenuSession } from '#src/data/home/useMenuSession.ts';
import type { Reminded } from '#src/data/home/useReminded.ts';
import { findRoom } from './find-room.ts';
import type { Answer, SavedAnswer, TodayActions, TodayData } from './today-actions.ts';

const MORE_SUGGESTIONS = 2;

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

const findMoment = ({ answer, clock }: Pick<MenuOptions, 'answer' | 'clock'>) => ({
  on: findLocalDate(clock.now, clock.timeZone),
  checkInId: answer.id,
});

function findTodaysRoom(options: MenuOptions, memory: MenuMemory) {
  const { data, answer, clock, isLongDay } = options;
  const today = findLocalDate(clock.now, clock.timeZone);
  return findRoom({
    memory,
    data,
    today,
    timeZone: clock.timeZone,
    mode: findCurrentPlan(data.plan ?? null, today)?.mode,
    minutes: answer.minutes,
    isWornOut: isLongDay === true && answer.energy === 'low',
  });
}

interface Limits extends Pick<ReturnType<typeof findRoom>, 'most' | 'minutesTogether'> {
  readonly memory: MenuMemory;
}

function chooseMenus(options: MenuOptions, { memory, most, minutesTogether }: Limits) {
  const { data, answer, clock, freeMinutes, session, reminded } = options;
  const all = listCandidates(data, clock);
  const choices = {
    candidates: all.filter(({ id }) => id !== reminded.id),
    rejected: session.rejected,
    energy: answer.energy,
    minutes: answer.minutes,
    freeMinutes,
  };
  const shown = [...new Set([...memory.ids, ...memory.finished.map(({ id }) => id)])];
  const { menu, tooBig } = chooseMenu({ ...choices, shown, most, minutesTogether });
  const longer = chooseMenu({
    ...choices,
    shown: menu.map(({ id }) => id),
    most: menu.length + MORE_SUGGESTIONS,
    minutesTogether: null,
  });
  return {
    menu,
    tooBig,
    isShort: longer.menu.length > menu.length,
    remindedCount: all.filter(({ id }) => id === reminded.id).length,
  };
}

function chooseSuggestions(options: MenuOptions) {
  const moment = findMoment(options);
  const memory = options.session.recall(moment);
  const room = findTodaysRoom(options, memory);
  const { menu, tooBig, isShort, remindedCount } = chooseMenus(options, { memory, ...room });
  const isFinished = room.doneCount > 0 && (room.most === 0 || memory.askedFor === null);
  const isAllDone = menu.length === 0 && isFinished;
  const isOutOfIdeas = menu.length === 0 && !isFinished;
  const inSight = room.doneCount + menu.length + remindedCount;
  return {
    moment,
    total: room.settledTotal ?? inSight,
    longerTotal: inSight + MORE_SUGGESTIONS,
    hasMore: isAllDone || isShort,
    suggestions: {
      menu,
      today: moment.on,
      isOutOfIdeas,
      isAllDone,
      tooBig: isOutOfIdeas && tooBig?.source.kind === 'task' ? tooBig.source.task : undefined,
    },
  };
}

const createMenuActions = ({ answer, clock, session, actions }: MenuOptions) => {
  const easier = findEasier(answer.energy);
  return {
    takeEasier: easier && (() => void actions.answer({ ...answer, energy: easier })),
    makeSkip: (id: string) => () => {
      session.reject(id);
    },
    makeHold:
      ({ id, estimateMinutes }: Pick<Suggestion, 'id' | 'estimateMinutes'>) =>
      () => {
        session.finish(findMoment({ answer, clock }), { id, minutes: estimateMinutes ?? 0 });
      },
  };
};

export function useMenu(options: MenuOptions) {
  const { remember, addMore } = options.session;
  const { suggestions, moment, total, longerTotal, hasMore } = chooseSuggestions(options);
  const { menu } = suggestions;
  const { on, checkInId } = moment;

  useEffect(() => {
    remember({ on, checkInId }, { ids: menu.map(({ id }) => id), total });
  }, [on, checkInId, menu, total, remember]);

  const showMore = () => {
    addMore(moment, longerTotal);
  };
  return {
    ...suggestions,
    ...createMenuActions(options),
    showMore: hasMore ? showMore : undefined,
  };
}
