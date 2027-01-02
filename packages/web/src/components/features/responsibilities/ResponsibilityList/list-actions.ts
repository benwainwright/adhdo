import type { Responsibility, ResponsibilityChange } from '@starter/core';
import type { Action } from '#src/components/core/ButtonRow/ButtonRow.tsx';
import { DELETE } from '#src/components/core/ButtonRow/delete-look.ts';
import type { useResponsibilityCard } from './useResponsibilityCard.ts';

export type ResponsibilityCardState = ReturnType<typeof useResponsibilityCard>;

type Status = Responsibility['status'];
type Simple = Exclude<ResponsibilityChange['kind'], 'defer'>;

const makeRun = (card: ResponsibilityCardState, kind: Simple) => () => {
  card.run({ kind });
};

const makeDelay = ({ panel, switchTo }: ResponsibilityCardState): Action => ({
  label: 'Do later',
  isExpanded: panel === 'defer',
  onPress: switchTo('defer'),
});

const listWhileActive = (card: ResponsibilityCardState): readonly Action[] => [
  ...(card.isDue ? [] : [makeDelay(card)]),
  { label: 'Pause', onPress: makeRun(card, 'pause') },
];

export const listMenu = (status: Status, card: ResponsibilityCardState): readonly Action[] =>
  status === 'archived'
    ? []
    : [
        { label: 'Edit', onPress: card.switchTo('edit') },
        ...(status === 'active' ? listWhileActive(card) : []),
        { ...DELETE, onPress: makeRun(card, 'archive') },
      ];

export function listChoices(status: Status, card: ResponsibilityCardState): readonly Action[] {
  switch (status) {
    case 'active': {
      return card.isDue ? [makeDelay(card), { label: 'Skip this time', onPress: card.skip }] : [];
    }
    case 'paused': {
      return [{ label: 'Resume', onPress: makeRun(card, 'resume') }];
    }
    case 'archived': {
      return [{ label: 'Bring back', onPress: makeRun(card, 'resume') }];
    }
  }
}
