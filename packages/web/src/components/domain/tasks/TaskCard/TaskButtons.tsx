import { AlarmClock, Ellipsis } from 'lucide-react';
import { ButtonRow } from '#src/components/core/ButtonRow/ButtonRow.tsx';
import type { useTaskCard } from './useTaskCard.ts';

interface TaskButtonsProperties {
  readonly title: string;
  readonly card: ReturnType<typeof useTaskCard>;
}

export function TaskButtons({ title, card: { panel, switchTo } }: TaskButtonsProperties) {
  const actions = [
    {
      label: 'Not now',
      icon: AlarmClock,
      hidesLabel: 'onPhones' as const,
      isExpanded: panel === 'defer',
      onPress: switchTo('defer'),
    },
    {
      label: 'More',
      icon: Ellipsis,
      hidesLabel: 'always' as const,
      isExpanded: panel === 'more',
      onPress: switchTo('more'),
    },
  ];
  return <ButtonRow look="bare" name={`Actions for ${title}`} subject={title} actions={actions} />;
}
