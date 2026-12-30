import type { Clock } from '@starter/core';
import { LoadStatus, type Loadable } from '#src/components/core/LoadStatus.tsx';
import { Notice, type NoticeProperties } from '#src/components/core/Notice/Notice.tsx';
import { DeadlineRisks } from '#src/components/domain/tasks/DeadlineRisks.tsx';
import type { TaskActions } from '#src/components/domain/tasks/TaskCard/useTaskCard.ts';
import { InboxReminder } from '#src/components/features/week/InboxReminder.tsx';
import type { WeekData } from '#src/components/features/week/WeekPlan/list-entries.ts';
import type { WeekPlanOptions } from '#src/components/features/week/WeekPlan/useWeekPlan.ts';
import { WeekPlan } from '#src/components/features/week/WeekPlan/WeekPlan.tsx';
import { WeekReview } from '#src/components/features/week/WeekReview.tsx';

interface WeekPageProperties {
  readonly state: Loadable<WeekData>;
  readonly inboxCount: number;
  readonly notice: NoticeProperties;
  readonly clock: Clock;
  readonly tasks: TaskActions;
  readonly savePlan: WeekPlanOptions['savePlan'];
  readonly retry: () => void;
}

export function WeekPage({ state, inboxCount, notice, retry, ...page }: WeekPageProperties) {
  const { clock, tasks, savePlan } = page;
  return (
    <main>
      <h1>Week</h1>
      <Notice {...notice} />
      {state.kind === 'ready' ? (
        <>
          <WeekReview data={state.data} clock={clock} />
          <DeadlineRisks tasks={state.data.tasks} clock={clock} actions={tasks} />
          <WeekPlan data={state.data} clock={clock} savePlan={savePlan} />
          <InboxReminder count={inboxCount} />
        </>
      ) : (
        <LoadStatus kind={state.kind} what="your week" retry={retry} />
      )}
    </main>
  );
}
