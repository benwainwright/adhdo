import type { Responsibility, ResponsibilityChange } from '@starter/core';
import type { Action } from '#src/components/core/ButtonRow/ButtonRow.tsx';
import { DELETE } from '#src/components/core/ButtonRow/delete-look.ts';
import { MORE } from '#src/components/core/ButtonRow/more-look.ts';
import type { useResponsibilityCard } from './useResponsibilityCard.ts';

export type ResponsibilityCardState = ReturnType<typeof useResponsibilityCard>;

type Simple = Exclude<ResponsibilityChange['kind'], 'defer'>;

const makeRun = (card: ResponsibilityCardState, kind: Simple) => () => {
  card.run({ kind });
};

const makeEdit = (card: ResponsibilityCardState): Action => ({
  label: 'Edit',
  onPress: card.switchTo('edit'),
});

const makeDelete = (card: ResponsibilityCardState): Action => ({
  ...DELETE,
  onPress: makeRun(card, 'archive'),
});

const makeDelay = ({ panel, switchTo }: ResponsibilityCardState): Action => ({
  label: 'Do later',
  isExpanded: panel === 'defer',
  onPress: switchTo('defer'),
});

export const listMore = (card: ResponsibilityCardState): readonly Action[] => [
  makeEdit(card),
  ...(card.isDue ? [] : [makeDelay(card)]),
  { label: 'Pause', onPress: makeRun(card, 'pause') },
  makeDelete(card),
];

export const listAside = ({ panel, switchTo }: ResponsibilityCardState): readonly Action[] => [
  { ...MORE, isExpanded: panel === 'more', onPress: switchTo('more') },
];

const listWhileActive = (card: ResponsibilityCardState) =>
  card.isDue ? [makeDelay(card), { label: 'Skip this time', onPress: card.skip }] : [];

export function listChoices(
  status: Responsibility['status'],
  card: ResponsibilityCardState,
): readonly Action[] {
  const onPress = makeRun(card, 'resume');
  if (status === 'active') {
    return listWhileActive(card);
  }
  return status === 'paused'
    ? [{ label: 'Resume', onPress }, makeEdit(card), makeDelete(card)]
    : [{ label: 'Bring back', onPress }];
}
