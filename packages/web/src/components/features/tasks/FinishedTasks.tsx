import { findLocalDate, type Clock, type Task } from '@starter/core';
import { CircleCheckBig, Undo2 } from 'lucide-react';
import { ButtonRow } from '#src/components/core/ButtonRow/ButtonRow.tsx';
import { Card } from '#src/components/core/Card/Card.tsx';
import { Empty } from '#src/components/core/Empty/Empty.tsx';
import { LoadStatus, type Loadable } from '#src/components/core/LoadStatus.tsx';
import { Meta } from '#src/components/core/Meta/Meta.tsx';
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
  const verb = status === 'completed' ? 'Done' : 'Deleted';
  return finishedAt === null
    ? verb
    : `${verb} on ${formatDay(findLocalDate(new Date(finishedAt), timeZone))}`;
}

function FinishedTask({ task, clock, reopen }: FinishedTaskProperties & { readonly task: Task }) {
  const { title } = task;
  const bringBack = {
    label: 'Bring back',
    icon: Undo2,
    onPress: () => {
      reopen(task);
    },
  };
  const row = { look: 'bare' as const, name: `Actions for ${title}`, subject: title };
  return (
    <Card name={title} aside={<ButtonRow {...row} actions={[bringBack]} />}>
      <h2>{title}</h2>
      <Meta items={[describeEnd(task, clock)]} />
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
      {state.kind === 'ready' && state.data.length === 0 && (
        <Empty icon={CircleCheckBig} text="Nothing finished yet." />
      )}
      <ShortList name="Finished" items={state.kind === 'ready' ? state.data : []} limit={FEW}>
        {(task) => <FinishedTask {...properties} task={task} />}
      </ShortList>
    </>
  );
}
