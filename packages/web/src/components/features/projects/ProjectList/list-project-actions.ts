import type { Project } from '@starter/core';
import type { Action } from '#src/components/core/ButtonRow/ButtonRow.tsx';
import { DELETE } from '#src/components/core/ButtonRow/delete-look.ts';
import type { useProjectCard } from './useProjectCard.ts';

type Card = Pick<ReturnType<typeof useProjectCard>, 'run' | 'switchTo'>;

export function listProjectActions(
  { status }: Pick<Project, 'status'>,
  { run, switchTo }: Card,
): readonly Action[] {
  return status === 'completed' || status === 'archived'
    ? []
    : [
        { label: 'Edit', onPress: switchTo('edit') },
        ...(status === 'active' ? [{ label: 'Pause', onPress: run('pause') }] : []),
        { label: 'Mark as finished', onPress: run('complete') },
        { ...DELETE, onPress: run('archive') },
      ];
}
