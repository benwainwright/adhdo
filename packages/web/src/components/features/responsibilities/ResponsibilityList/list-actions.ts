import type { Responsibility, ResponsibilityChange } from '@starter/core';
import type { Action } from '#src/components/core/ButtonRow/ButtonRow.tsx';
import type { useResponsibilityCard } from './useResponsibilityCard.ts';

export type ResponsibilityCardState = ReturnType<typeof useResponsibilityCard>;

type Simple = Exclude<ResponsibilityChange['kind'], 'defer'>;

const makeAction = (card: ResponsibilityCardState, [label, kind]: [string, Simple]): Action => ({
  label,
  onPress: () => {
    card.run({ kind });
  },
});

export function listMore(card: ResponsibilityCardState) {
  return [
    { label: 'Edit', onPress: card.switchTo('edit') },
    makeAction(card, ['Pause', 'pause']),
    makeAction(card, ['Let it go', 'archive']),
  ];
}

export function listActions(status: Responsibility['status'], card: ResponsibilityCardState) {
  switch (status) {
    case 'active': {
      return [
        { label: 'Done', onPress: card.finish },
        { label: 'Not now', onPress: card.switchTo('defer') },
        { label: 'More', onPress: card.switchTo('more') },
      ];
    }
    case 'paused': {
      return [
        makeAction(card, ['Resume', 'resume']),
        { label: 'Edit', onPress: card.switchTo('edit') },
        makeAction(card, ['Let it go', 'archive']),
      ];
    }
    case 'archived': {
      return [makeAction(card, ['Bring back', 'resume'])];
    }
  }
}
