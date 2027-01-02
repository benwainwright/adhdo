import type { Task } from '@starter/core';
import { ButtonRow } from '#src/components/core/ButtonRow/ButtonRow.tsx';
import { FirstStepForm } from '#src/components/domain/tasks/FirstStepForm/FirstStepForm.tsx';
import { SplitForm } from '#src/components/domain/tasks/SplitForm/SplitForm.tsx';
import { useTaskCard } from '#src/components/domain/tasks/TaskCard/useTaskCard.ts';
import { TaskDefer } from '#src/components/domain/tasks/TaskDefer/TaskDefer.tsx';
import { TaskScore } from '#src/components/domain/tasks/TaskScore/TaskScore.tsx';
import { QuietCard } from './QuietCard.tsx';
import type { SuggestionControls } from './today-actions.ts';

interface TaskSuggestionProperties extends SuggestionControls {
  readonly task: Task;
  readonly needsStart: boolean;
}

interface SuggestionPanelProperties {
  readonly task: Task;
  readonly today: string;
  readonly card: ReturnType<typeof useTaskCard>;
}

function SuggestionPanel({ task, today, card }: SuggestionPanelProperties) {
  const { panel, switchTo } = card;
  const { title } = task;
  const more = [
    { label: 'Do later', onPress: switchTo('defer') },
    { label: 'Break into steps', onPress: switchTo('split') },
    { label: 'Priority score', onPress: switchTo('score') },
  ];
  return (
    <>
      {panel === 'more' && (
        <ButtonRow look="quiet" name={`More for ${title}`} subject={title} actions={more} />
      )}
      {panel === 'defer' && <TaskDefer task={task} today={today} delay={card.delay} />}
      {panel === 'score' && <TaskScore task={task} />}
      {panel === 'split' && <SplitForm title={title} save={card.split} close={card.leave} />}
      {panel === 'start' && <FirstStepForm title={title} save={card.start} close={card.leave} />}
    </>
  );
}

export function TaskSuggestion({ task, needsStart, ...controls }: TaskSuggestionProperties) {
  const { about, today, actions, skip, keepPlace } = controls;
  const card = useTaskCard(task, actions.tasks);
  const { panel, switchTo } = card;
  const finish = () => {
    keepPlace();
    card.finish();
  };
  const start = {
    label: 'Add a first step',
    isExpanded: panel === 'start',
    onPress: switchTo('start'),
  };
  const quiet = { title: task.title, about, finish, skip, isOpen: panel === 'more' };
  return (
    <QuietCard {...quiet} start={needsStart ? start : undefined} switchMore={switchTo('more')}>
      <SuggestionPanel task={task} today={today} card={card} />
    </QuietCard>
  );
}
