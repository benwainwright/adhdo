import { LoadStatus, type Loadable } from '#src/components/core/LoadStatus.tsx';
import { Notice, type NoticeProperties } from '#src/components/core/Notice/Notice.tsx';
import { DeadlineRisks } from '#src/components/domain/tasks/DeadlineRisks.tsx';
import type { SecondLookActions } from '#src/components/domain/tasks/SecondLook/second-look-actions.ts';
import { SecondLook } from '#src/components/domain/tasks/SecondLook/SecondLook.tsx';
import { InboxReminder } from '#src/components/features/week/InboxReminder.tsx';
import type { WeekData } from '#src/components/features/week/WeekPlan/list-entries.ts';
import type { WeekPlanOptions } from '#src/components/features/week/WeekPlan/useWeekPlan.ts';
import { WeekPlan } from '#src/components/features/week/WeekPlan/WeekPlan.tsx';
import { WeekReview } from '#src/components/features/week/WeekReview.tsx';

const FEW = 2;

interface WeekPageProperties extends Omit<WeekPlanOptions, 'data'> {
  readonly state: Loadable<WeekData>;
  readonly inboxCount: number;
  readonly notice: NoticeProperties;
  readonly actions: SecondLookActions;
  readonly retry: () => void;
}

export function WeekPage(properties: WeekPageProperties) {
  const { state, inboxCount, notice, actions, retry, ...plan } = properties;
  const { clock } = plan;
  return (
    <main>
      <h1>Week</h1>
      <Notice {...notice} />
      {state.kind === 'ready' ? (
        <>
          <WeekReview data={state.data} clock={clock} />
          <DeadlineRisks tasks={state.data.tasks} clock={clock} actions={actions.tasks} />
          <WeekPlan {...plan} data={state.data} />
          <SecondLook data={state.data} clock={clock} most={FEW} actions={actions} />
          <InboxReminder count={inboxCount} />
        </>
      ) : (
        <LoadStatus kind={state.kind} what="your week" retry={retry} />
      )}
    </main>
  );
}
