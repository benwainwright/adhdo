import { ButtonRow } from '#src/components/core/ButtonRow/ButtonRow.tsx';
import { Meta } from '#src/components/core/Meta/Meta.tsx';
import { TaskFrame } from '#src/components/domain/tasks/TaskCard/TaskFrame.tsx';
import {
  useTaskCard,
  type TaskActions,
} from '#src/components/domain/tasks/TaskCard/useTaskCard.ts';
import { describeStuck, isAside } from './describe-stuck.ts';
import { listReasons, listTaskChoices, type StuckTaskItem } from './list-task-choices.ts';

interface StuckTaskProperties {
  readonly item: StuckTaskItem;
  readonly today: string;
  readonly actions: TaskActions;
}

export function StuckTask({ item, today, actions }: StuckTaskProperties) {
  const { task, title, isPutOff } = item;
  const card = useTaskCard(task, actions);
  const reasons = isPutOff && !isAside(item) ? listReasons(card) : [];
  const choices = listTaskChoices(item, card);
  const row = { look: 'quiet' as const, subject: title };
  const rows = (
    <>
      {reasons.length > 0 && (
        <ButtonRow {...row} name={`In the way of ${title}`} actions={reasons} />
      )}
      <ButtonRow {...row} name={`Choices for ${title}`} actions={choices} />
    </>
  );
  return (
    <TaskFrame {...{ task, today, card }} shown={[...reasons, ...choices]} choices={rows}>
      <h3>{title}</h3>
      <Meta items={[describeStuck(item)]} />
    </TaskFrame>
  );
}
