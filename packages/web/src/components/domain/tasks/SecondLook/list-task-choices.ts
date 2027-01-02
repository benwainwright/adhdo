import type { Obstacle, StuckItem } from '@starter/core';
import type { Action } from '#src/components/core/ButtonRow/ButtonRow.tsx';
import { DELETE } from '#src/components/core/ButtonRow/delete-look.ts';
import type { useTaskCard } from '#src/components/domain/tasks/TaskCard/useTaskCard.ts';
import { isAside } from './describe-stuck.ts';

type Card = Pick<ReturnType<typeof useTaskCard>, 'panel' | 'run' | 'switchTo'>;

export type StuckTaskItem = Extract<StuckItem, { readonly kind: 'task' }>;

export function listReasons({ panel, run, switchTo }: Card): Action[] {
  const makeLearn = (obstacle: Obstacle) => () => {
    run({ kind: 'keep', obstacle });
  };
  const wait = () => {
    run({ kind: 'wait' });
  };
  return [
    { label: 'Too big', isExpanded: panel === 'split', onPress: switchTo('split') },
    { label: 'Not sure how to start', isExpanded: panel === 'start', onPress: switchTo('start') },
    { label: 'Takes too much energy', onPress: makeLearn('tiring') },
    { label: 'Needs more time', onPress: makeLearn('no-time') },
    { label: 'Dreading it', onPress: makeLearn('dreaded') },
    { label: 'Waiting on someone', onPress: wait },
  ];
}

export function listTaskChoices(item: StuckTaskItem, { panel, run, switchTo }: Card): Action[] {
  const makeRun = (kind: 'keep' | 'reopen' | 'archive') => () => {
    run({ kind });
  };
  const remove = { ...DELETE, onPress: makeRun('archive') };
  if (isAside(item)) {
    return [
      { label: 'Bring back now', onPress: makeRun('reopen') },
      { label: 'Still waiting', onPress: makeRun('keep') },
      remove,
    ];
  }
  const split = {
    label: 'Break into steps',
    isExpanded: panel === 'split',
    onPress: switchTo('split'),
  };
  return [
    { label: 'Keep it', onPress: makeRun('keep') },
    ...(item.isPutOff ? [] : [split]),
    { label: 'Do later', isExpanded: panel === 'defer', onPress: switchTo('defer') },
    remove,
  ];
}
