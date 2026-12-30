import { findLocalDate, type Clock, type Task } from '@starter/core';
import { ButtonRow } from '#src/components/core/ButtonRow/ButtonRow.tsx';
import { Card } from '#src/components/core/Card/Card.tsx';
import { LoadStatus, type Loadable } from '#src/components/core/LoadStatus.tsx';
import { Notice, type NoticeProperties } from '#src/components/core/Notice/Notice.tsx';
import { ShortList } from '#src/components/core/ShortList/ShortList.tsx';
import { formatDay } from '#src/lib/format.ts';

const FEW = 10;

interface FinishedTaskProperties {
  readonly clock: Clock;
  readonly reopen: (task: Task) => void;
}

export interface FinishedTasksProperties extends FinishedTaskProperties {
  readonly state: Loadable<readonly Task[]>;
  readonly notice: NoticeProperties;
  readonly retry: () => void;
}

function describeEnd({ status, finishedAt }: Task, { timeZone }: Clock) {
  const verb = status === 'completed' ? 'Done' : 'Let go';
  return finishedAt === null
    ? verb
    : `${verb} on ${formatDay(findLocalDate(new Date(finishedAt), timeZone))}`;
}

function FinishedTask({ task, clock, reopen }: FinishedTaskProperties & { readonly task: Task }) {
  const { title } = task;
  const bringBack = {
    label: 'Bring back',
    onPress: () => {
      reopen(task);
    },
  };
  return (
    <Card name={title}>
      <h2>{title}</h2>
      <p>{describeEnd(task, clock)}</p>
      <ButtonRow name={`Actions for ${title}`} subject={title} actions={[bringBack]} />
    </Card>
  );
}

export function FinishedTasks({ state, notice, retry, ...properties }: FinishedTasksProperties) {
  return (
    <>
      <Notice {...notice} />
      {state.kind !== 'ready' && (
        <LoadStatus kind={state.kind} what="your finished tasks" retry={retry} />
      )}
      {state.kind === 'ready' && state.data.length === 0 && <p>Nothing finished yet.</p>}
      <ShortList name="Finished" items={state.kind === 'ready' ? state.data : []} limit={FEW}>
        {(task) => <FinishedTask {...properties} task={task} />}
      </ShortList>
    </>
  );
}
