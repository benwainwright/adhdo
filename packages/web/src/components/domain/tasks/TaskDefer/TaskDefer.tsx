import type { Task } from '@starter/core';
import { SelectField } from '#src/components/core/SelectField.tsx';
import { DeferChoices } from '#src/components/domain/tasks/DeferChoices/DeferChoices.tsx';
import { useTaskDefer, type Delay } from './useTaskDefer.ts';

const REASONS = [
  { value: '', label: 'Nothing in particular' },
  { value: 'too-big', label: 'It’s too big' },
  { value: 'unclear', label: 'I’m not sure how to start' },
  { value: 'tiring', label: 'It takes too much energy' },
  { value: 'no-time', label: 'It needs more time than I have' },
  { value: 'dreaded', label: 'I’m dreading it' },
];

interface TaskDeferProperties {
  readonly task: Task;
  readonly today: string;
  readonly delay: Delay;
  readonly close: () => void;
}

export function TaskDefer({ task, today, delay, close }: TaskDeferProperties) {
  const answer = useTaskDefer(task, delay);
  const field = { value: answer.reason, onChange: answer.setReason, options: REASONS };
  return (
    <>
      {answer.isAsking && <SelectField {...field} label="What’s getting in the way? (optional)" />}
      <DeferChoices title={task.title} today={today} defer={answer.defer} close={close} />
    </>
  );
}
