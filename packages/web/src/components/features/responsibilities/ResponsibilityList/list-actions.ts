import type { Responsibility, ResponsibilityChange } from '@starter/core';
import { AlarmClock, Ellipsis } from 'lucide-react';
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

const makeEdit = (card: ResponsibilityCardState): Action => ({
  label: 'Edit',
  onPress: card.switchTo('edit'),
});

export const listMore = (card: ResponsibilityCardState) => [
  makeEdit(card),
  makeAction(card, ['Pause', 'pause']),
  makeAction(card, ['Let it go', 'archive']),
];

export const listAside = ({ panel, switchTo }: ResponsibilityCardState): readonly Action[] => [
  {
    label: 'Not now',
    icon: AlarmClock,
    hidesLabel: 'onPhones',
    isExpanded: panel === 'defer',
    onPress: switchTo('defer'),
  },
  {
    label: 'More',
    icon: Ellipsis,
    hidesLabel: 'always',
    isExpanded: panel === 'more',
    onPress: switchTo('more'),
  },
];

export const listChoices = (
  status: Exclude<Responsibility['status'], 'active'>,
  card: ResponsibilityCardState,
) =>
  status === 'paused'
    ? [
        makeAction(card, ['Resume', 'resume']),
        makeEdit(card),
        makeAction(card, ['Let it go', 'archive']),
      ]
    : [makeAction(card, ['Bring back', 'resume'])];
