import type { StuckItem } from '@starter/core';
import { AsideChoices } from './AsideChoices.tsx';
import { isAside } from './describe-stuck.ts';
import type { SecondLookActions } from './second-look-actions.ts';
import { StuckProject } from './StuckProject.tsx';
import { StuckTask } from './StuckTask.tsx';

interface StuckChoicesProperties {
  readonly item: StuckItem;
  readonly today: string;
  readonly actions: SecondLookActions;
}

export function StuckChoices({ item, today, actions }: StuckChoicesProperties) {
  if (isAside(item)) {
    return <AsideChoices item={item} actions={actions} />;
  }
  return item.kind === 'task' ? (
    <StuckTask task={item.task} today={today} actions={actions} />
  ) : (
    <StuckProject project={item.project} actions={actions} />
  );
}
