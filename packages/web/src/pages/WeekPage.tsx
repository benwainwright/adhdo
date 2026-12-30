import { LoadStatus, type Loadable } from '#src/components/core/LoadStatus.tsx';
import { Notice, type NoticeProperties } from '#src/components/core/Notice/Notice.tsx';
import { PageHeader } from '#src/components/core/PageHeader/PageHeader.tsx';
import { InboxReminder } from '#src/components/domain/inbox/InboxReminder.tsx';
import { DeadlineRisks } from '#src/components/domain/tasks/DeadlineRisks.tsx';
import type { SecondLookActions } from '#src/components/domain/tasks/SecondLook/second-look-actions.ts';
import { SecondLook } from '#src/components/domain/tasks/SecondLook/SecondLook.tsx';
import {
  WeekCalendar,
  type WeekCalendarProperties,
} from '#src/components/features/week/WeekCalendar.tsx';
import type { WeekData } from '#src/components/features/week/WeekPlan/list-entries.ts';
import type { WeekPlanOptions } from '#src/components/features/week/WeekPlan/useWeekPlan.ts';
import { WeekPlan } from '#src/components/features/week/WeekPlan/WeekPlan.tsx';
import { WeekReview } from '#src/components/features/week/WeekReview.tsx';

const FEW = 2;

interface WeekPageProperties extends Omit<WeekPlanOptions, 'data'> {
  readonly state: Loadable<WeekData>;
  readonly calendar: Omit<WeekCalendarProperties, 'clock'>;
  readonly inboxCount: number;
  readonly notice: NoticeProperties;
  readonly actions: SecondLookActions;
  readonly retry: () => void;
}

export function WeekPage(properties: WeekPageProperties) {
  const { state, calendar, inboxCount, notice, actions, retry, ...plan } = properties;
  const { clock } = plan;
  return (
    <main>
      <PageHeader title="Week" />
      <Notice {...notice} />
      {state.kind === 'ready' ? (
        <>
          <WeekReview data={state.data} clock={clock} />
          <DeadlineRisks {...state.data} clock={clock} actions={actions.tasks} />
          <WeekCalendar {...calendar} clock={clock} />
          <WeekPlan {...plan} freeDays={calendar.freeDays} data={state.data} />
          <SecondLook includesAside data={state.data} clock={clock} most={FEW} actions={actions} />
          <InboxReminder count={inboxCount} />
        </>
      ) : (
        <LoadStatus kind={state.kind} what="your week" retry={retry} />
      )}
    </main>
  );
}
