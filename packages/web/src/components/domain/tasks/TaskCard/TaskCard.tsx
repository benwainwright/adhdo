import { findLocalDate, type Clock, type Task } from '@starter/core';
import { ButtonRow } from '#src/components/core/ButtonRow/ButtonRow.tsx';
import { Card } from '#src/components/core/Card/Card.tsx';
import { Meta } from '#src/components/core/Meta/Meta.tsx';
import { describeDeadline, describeTask } from '#src/components/domain/tasks/describe-task.ts';
import { TaskForm } from '#src/components/domain/tasks/TaskForm/TaskForm.tsx';
import { TaskButtons } from './TaskButtons.tsx';
import { TaskPanel } from './TaskPanel.tsx';
import { useTaskCard, type TaskActions } from './useTaskCard.ts';

export interface TaskCardProperties {
  readonly task: Task;
  readonly parent?: Task | undefined;
  readonly nextStep?: Task | undefined;
  readonly needsStart?: boolean;
  readonly clock: Clock;
  readonly actions: TaskActions;
}

type StartProperties = Pick<ReturnType<typeof useTaskCard>, 'panel' | 'switchTo'>;

function StartButton({ title, panel, switchTo }: StartProperties & { readonly title: string }) {
  const isExpanded = panel === 'start';
  const actions = [{ label: 'Add a first step', isExpanded, onPress: switchTo('start') }];
  return <ButtonRow look="quiet" name={`Start on ${title}`} subject={title} actions={actions} />;
}

export function TaskCard({ task, clock, actions, ...details }: TaskCardProperties) {
  const card = useTaskCard(task, actions);
  const { title, notes } = task;
  if (card.panel === 'edit') {
    const form = { name: `Edit ${title}`, saveLabel: 'Save', start: task };
    return (
      <Card name={title}>
        <TaskForm {...form} save={card.save} close={card.leave} />
      </Card>
    );
  }
  const { parent, nextStep, needsStart = false } = details;
  const goal = parent ? `A step towards “${parent.title}”` : '';
  const next = nextStep ? `Next step: ${nextStep.title}` : '';
  const items = [goal, card.projectText, describeTask(task, clock), next];
  const panel = (
    <>
      {needsStart && <StartButton title={title} panel={card.panel} switchTo={card.switchTo} />}
      <TaskPanel task={task} today={findLocalDate(clock.now, clock.timeZone)} card={card} />
    </>
  );
  const buttons = <TaskButtons title={title} card={card} />;
  return (
    <Card name={title} finish={card.finish} aside={buttons} below={panel}>
      <h3>{title}</h3>
      <Meta mark={describeDeadline(task, clock)} items={items} />
      {notes !== '' && <p>{notes}</p>}
    </Card>
  );
}
