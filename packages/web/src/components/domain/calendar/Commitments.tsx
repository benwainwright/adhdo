import type { BusyTime, Clock } from '@starter/core';
import { DatedRow } from '#src/components/core/DatedRow/DatedRow.tsx';
import { ShortList } from '#src/components/core/ShortList/ShortList.tsx';
import { describeCommitment } from './describe-commitment.ts';

const FEW = 3;

interface CommitmentsProperties {
  readonly commitments: readonly BusyTime[];
  readonly clock: Clock;
  readonly showsDay?: boolean;
}

export function Commitments({ commitments, clock, showsDay = false }: CommitmentsProperties) {
  const items = commitments.map((commitment, index) => ({
    id: `${commitment.startsAt} ${String(index)}`,
    ...describeCommitment(commitment, clock),
  }));
  return items.length === 0 ? null : (
    <ShortList name="Already in your calendar" items={items} limit={FEW}>
      {({ day, time, title }) =>
        showsDay ? (
          <DatedRow when={day} text={title} detail={time} />
        ) : (
          <DatedRow when={time} text={title} />
        )
      }
    </ShortList>
  );
}
