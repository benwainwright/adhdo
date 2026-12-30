import { findLocalDate, type Clock, type Task } from '@starter/core';
import { ButtonRow } from '#src/components/core/ButtonRow/ButtonRow.tsx';
import { DeferChoices } from '#src/components/domain/tasks/DeferChoices/DeferChoices.tsx';
import { SplitForm } from '#src/components/domain/tasks/SplitForm/SplitForm.tsx';
import { TaskMore } from './TaskMore.tsx';
import type { useTaskCard } from './useTaskCard.ts';

interface TaskButtonsProperties {
  readonly task: Task;
  readonly clock: Clock;
  readonly card: ReturnType<typeof useTaskCard>;
}

export function TaskButtons({ task, clock, card }: TaskButtonsProperties) {
  const { panel, run, switchTo } = card;
  const { title } = task;
  const finish = () => {
    run({ kind: 'complete' });
  };
  const delay = (until: string) => {
    run({ kind: 'defer', until });
  };
  const actions = [
    { label: 'Done', onPress: finish },
    { label: 'Not now', onPress: switchTo('defer') },
    { label: 'More', onPress: switchTo('more') },
  ];
  const today = findLocalDate(clock.now, clock.timeZone);
  return (
    <>
      <ButtonRow name={`Actions for ${title}`} subject={title} actions={actions} />
      {panel === 'defer' && <DeferChoices title={title} today={today} defer={delay} />}
      {panel === 'more' && <TaskMore task={task} card={card} />}
      {panel === 'split' && <SplitForm title={title} save={card.split} close={card.leave} />}
    </>
  );
}
