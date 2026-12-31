import type { Obstacle, Task } from '@starter/core';
import { ButtonRow, type Action } from '#src/components/core/ButtonRow/ButtonRow.tsx';
import { DELETE } from '#src/components/core/ButtonRow/delete-look.ts';
import { TaskPanel } from '#src/components/domain/tasks/TaskCard/TaskPanel.tsx';
import { useTaskCard } from '#src/components/domain/tasks/TaskCard/useTaskCard.ts';
import type { SecondLookActions } from './second-look-actions.ts';

interface PutOffTaskProperties {
  readonly task: Task;
  readonly today: string;
  readonly actions: SecondLookActions;
}

type Card = Pick<ReturnType<typeof useTaskCard>, 'panel' | 'run' | 'switchTo'>;

function listReasons({ panel, run, switchTo }: Card): Action[] {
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

export function PutOffTask({ task, today, actions }: PutOffTaskProperties) {
  const card = useTaskCard(task, actions.tasks);
  const { panel, run, switchTo } = card;
  const { title } = task;
  const makeRun = (kind: 'keep' | 'archive') => () => {
    run({ kind });
  };
  const reasons = listReasons(card);
  const choices = [
    { label: 'Keep it', onPress: makeRun('keep') },
    { label: 'Do later', isExpanded: panel === 'defer', onPress: switchTo('defer') },
    { ...DELETE, onPress: makeRun('archive') },
  ];
  return (
    <>
      <ButtonRow look="quiet" name={`In the way of ${title}`} subject={title} actions={reasons} />
      <TaskPanel task={task} today={today} card={card} />
      <ButtonRow look="quiet" name={`Actions for ${title}`} subject={title} actions={choices} />
    </>
  );
}
