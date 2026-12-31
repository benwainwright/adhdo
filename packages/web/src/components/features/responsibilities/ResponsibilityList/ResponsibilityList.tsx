import {
  findLocalDate,
  type Clock,
  type NewResponsibility as NewDetails,
  type Responsibility,
} from '@starter/core';
import { RefreshCw } from 'lucide-react';
import { Empty } from '#src/components/core/Empty/Empty.tsx';
import { LoadStatus, type Loadable } from '#src/components/core/LoadStatus.tsx';
import { Notice, type NoticeProperties } from '#src/components/core/Notice/Notice.tsx';
import { ShortList } from '#src/components/core/ShortList/ShortList.tsx';
import type { Outcome } from '#src/data/useCommands.ts';
import { NewResponsibility } from './NewResponsibility.tsx';
import { ResponsibilityCard } from './ResponsibilityCard.tsx';
import type { ResponsibilityCardActions } from './useResponsibilityCard.ts';
import { useResponsibilityList } from './useResponsibilityList.ts';

const FEW = 5;

export interface ResponsibilityListProperties {
  readonly state: Loadable<readonly Responsibility[]>;
  readonly notice: NoticeProperties;
  readonly clock: Clock;
  readonly actions: ResponsibilityCardActions;
  readonly add: (details: Omit<NewDetails, 'id'>) => Promise<Outcome>;
  readonly retry: () => void;
}

export function ResponsibilityList(properties: ResponsibilityListProperties) {
  const { state, notice, clock, actions, add, retry } = properties;
  const responsibilities = state.kind === 'ready' ? state.data : [];
  const today = findLocalDate(clock.now, clock.timeZone);
  const { groups, ...adding } = useResponsibilityList({ responsibilities, today, add });
  return (
    <>
      <NewResponsibility {...adding} />
      <Notice {...notice} />
      {state.kind !== 'ready' && (
        <LoadStatus kind={state.kind} what="your responsibilities" retry={retry} />
      )}
      {state.kind === 'ready' && groups.length === 0 && (
        <Empty icon={RefreshCw} text="No responsibilities at the moment." />
      )}
      {groups.map((group) => (
        <section key={group.name} aria-label={group.name}>
          <h2>{group.name}</h2>
          <ShortList name={group.name} items={group.responsibilities} limit={FEW}>
            {(each) => <ResponsibilityCard responsibility={each} today={today} actions={actions} />}
          </ShortList>
        </section>
      ))}
    </>
  );
}
