import type { StuckItem } from '@starter/core';
import { ButtonRow } from '#src/components/core/ButtonRow/ButtonRow.tsx';
import type { SecondLookActions } from './second-look-actions.ts';

interface AsideChoicesProperties {
  readonly item: StuckItem;
  readonly actions: SecondLookActions;
}

function listChoices(item: StuckItem, { tasks, projects }: SecondLookActions) {
  if (item.kind === 'project') {
    const { project } = item;
    return [
      { label: 'Resume', onPress: () => void projects.update(project, { kind: 'resume' }) },
      { label: 'Keep it paused', onPress: () => void projects.update(project, { kind: 'pause' }) },
      { label: 'Let it go', onPress: () => void projects.update(project, { kind: 'archive' }) },
    ];
  }
  const { task } = item;
  return [
    { label: 'Bring back now', onPress: () => void tasks.update(task, { kind: 'reopen' }) },
    { label: 'Still waiting', onPress: () => void tasks.update(task, { kind: 'keep' }) },
    { label: 'Let it go', onPress: () => void tasks.update(task, { kind: 'archive' }) },
  ];
}

export function AsideChoices({ item, actions }: AsideChoicesProperties) {
  const { title } = item;
  const row = { name: `Actions for ${title}`, subject: title };
  return <ButtonRow look="quiet" {...row} actions={listChoices(item, actions)} />;
}
