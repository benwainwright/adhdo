import { findLocalDate, type Clock, type Task } from '@starter/core';
import { ButtonRow } from '#src/components/core/ButtonRow/ButtonRow.tsx';
import { Meta } from '#src/components/core/Meta/Meta.tsx';
import { describeDeadline, describeTask } from '#src/components/domain/tasks/describe-task.ts';
import { TaskFrame } from './TaskFrame.tsx';
import { useTaskCard, type TaskActions } from './useTaskCard.ts';

export interface TaskCardProperties {
  readonly task: Task;
  readonly parent?: Task | undefined;
  readonly nextStep?: Task | undefined;
  readonly needsStart?: boolean;
  readonly link?: string;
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
  const { parent, nextStep, needsStart = false, link = '' } = details;
  const goal = parent ? `A step towards “${parent.title}”` : '';
  const next = nextStep ? `Next step: ${nextStep.title}` : '';
  const items = [link, goal, card.projectText, describeTask(task, clock), next];
  const start = needsStart && (
    <StartButton title={title} panel={card.panel} switchTo={card.switchTo} />
  );
  const today = findLocalDate(clock.now, clock.timeZone);
  return (
    <TaskFrame task={task} today={today} card={card} choices={start}>
      <h3>{title}</h3>
      <Meta mark={describeDeadline(task, clock)} items={items} />
      {notes !== '' && <p>{notes}</p>}
    </TaskFrame>
  );
}
