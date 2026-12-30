import type { BusyTime, Clock } from '@starter/core';
import { ShortList } from '#src/components/core/ShortList/ShortList.tsx';
import { describeCommitment } from './describe-commitment.ts';

const FEW = 3;

interface CommitmentsProperties {
  readonly commitments: readonly BusyTime[];
  readonly clock: Clock;
}

export function Commitments({ commitments, clock }: CommitmentsProperties) {
  const items = commitments.map((commitment, index) => ({
    id: `${commitment.startsAt} ${String(index)}`,
    text: describeCommitment(commitment, clock),
  }));
  return items.length === 0 ? null : (
    <ShortList name="Already in your calendar" items={items} limit={FEW}>
      {({ text }) => <p>{text}</p>}
    </ShortList>
  );
}
