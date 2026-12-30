import { ButtonRow } from '#src/components/core/ButtonRow/ButtonRow.tsx';
import { MORE } from '#src/components/core/ButtonRow/more-look.ts';
import type { useTaskCard } from './useTaskCard.ts';

interface TaskButtonsProperties {
  readonly title: string;
  readonly card: ReturnType<typeof useTaskCard>;
}

export function TaskButtons({ title, card: { panel, switchTo } }: TaskButtonsProperties) {
  const actions = [{ ...MORE, isExpanded: panel === 'more', onPress: switchTo('more') }];
  return <ButtonRow look="bare" name={`Actions for ${title}`} subject={title} actions={actions} />;
}
