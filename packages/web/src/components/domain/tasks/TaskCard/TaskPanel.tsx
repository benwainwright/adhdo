import { FirstStepForm } from '#src/components/domain/tasks/FirstStepForm/FirstStepForm.tsx';
import { SplitForm } from '#src/components/domain/tasks/SplitForm/SplitForm.tsx';
import { TaskDefer } from '#src/components/domain/tasks/TaskDefer/TaskDefer.tsx';
import { TaskScore } from '#src/components/domain/tasks/TaskScore/TaskScore.tsx';
import { TaskMore, type TaskMoreProperties } from './TaskMore.tsx';

export function TaskPanel(options: TaskMoreProperties) {
  const { task, today, card } = options;
  const { title } = task;
  return (
    <>
      {card.panel === 'defer' && <TaskDefer task={task} today={today} delay={card.delay} />}
      {card.panel === 'more' && <TaskMore {...options} />}
      {card.panel === 'score' && <TaskScore task={task} />}
      {card.panel === 'split' && <SplitForm title={title} save={card.split} close={card.leave} />}
      {card.panel === 'start' && (
        <FirstStepForm title={title} save={card.start} close={card.leave} />
      )}
    </>
  );
}
