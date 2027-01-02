import { listRecentlyFinished, type Clock, type Task, type Workload } from '@starter/core';
import { FinishedRow } from '#src/components/core/FinishedRow/FinishedRow.tsx';
import { Part } from '#src/components/core/Part/Part.tsx';
import { ShortList } from '#src/components/core/ShortList/ShortList.tsx';
import { formatDay } from '#src/lib/format.ts';

const FEW = 5;
const NAME = 'What moved in the last week';

interface WeekReviewProperties {
  readonly data: Workload & { readonly finished: readonly Task[] };
  readonly clock: Clock;
}

export function WeekReview({ data, clock }: WeekReviewProperties) {
  const finished = listRecentlyFinished({ ...data, tasks: data.finished }, clock);
  return (
    <Part isFramed name={NAME}>
      {finished.length === 0 && <p>It was a quiet one. That’s all right, this week is new.</p>}
      <ShortList name={NAME} items={finished} limit={FEW}>
        {({ title, on }) => <FinishedRow text={title} when={formatDay(on)} />}
      </ShortList>
    </Part>
  );
}
