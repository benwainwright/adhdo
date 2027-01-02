import { LoadStatus, type Loadable } from '#src/components/core/LoadStatus.tsx';
import { Notice, type NoticeProperties } from '#src/components/core/Notice/Notice.tsx';
import { PageHeader } from '#src/components/core/PageHeader/PageHeader.tsx';
import { InboxReminder } from '#src/components/domain/inbox/InboxReminder.tsx';
import { DeadlineRisks } from '#src/components/domain/tasks/DeadlineRisks.tsx';
import type { SecondLookActions } from '#src/components/domain/tasks/SecondLook/second-look-actions.ts';
import { SecondLook } from '#src/components/domain/tasks/SecondLook/SecondLook.tsx';
import { WeekCheckIn } from '#src/components/domain/week/WeekCheckIn/WeekCheckIn.tsx';
import type { WeekPlanOptions } from '#src/components/features/week/WeekPlan/useWeekPlan.ts';
import { WeekPlan } from '#src/components/features/week/WeekPlan/WeekPlan.tsx';
import { WeekReview } from '#src/components/features/week/WeekReview.tsx';
import {
  WeekRoom,
  type WeekRoomProperties,
} from '#src/components/features/week/WeekRoom/WeekRoom.tsx';
import type { PlanActions } from '#src/data/week/plan-actions.ts';
import type { WeekData } from '#src/data/week/useWeekData.ts';

const FEW = 2;

interface WeekPageProperties extends Pick<WeekPlanOptions, 'clock' | 'usualMode'> {
  readonly state: Loadable<WeekData>;
  readonly calendar: Omit<WeekRoomProperties, 'clock'>;
  readonly inboxCount: number;
  readonly notice: NoticeProperties;
  readonly actions: SecondLookActions & { readonly plans: PlanActions };
  readonly retry: () => void;
}

type ReadyWeekProperties = Omit<WeekPageProperties, 'state' | 'notice' | 'retry'> & {
  readonly data: WeekData;
};

function ReadyWeek({ data, calendar, inboxCount, actions, ...plan }: ReadyWeekProperties) {
  const { clock } = plan;
  const { save, update } = actions.plans;
  const planActions = { savePlan: save, taskActions: actions.tasks };
  return (
    <>
      <WeekCheckIn record={data} clock={clock} update={update} />
      <WeekReview data={data} clock={clock} />
      <DeadlineRisks {...data} clock={clock} actions={actions.tasks} />
      <WeekRoom {...calendar} clock={clock} />
      <WeekPlan {...plan} freeDays={calendar.room.things} data={data} {...planActions} />
      <SecondLook includesAside data={data} clock={clock} most={FEW} actions={actions} />
      <InboxReminder count={inboxCount} />
    </>
  );
}

export function WeekPage({ state, notice, retry, ...week }: WeekPageProperties) {
  return (
    <main>
      <PageHeader title="Week" />
      <Notice {...notice} />
      {state.kind === 'ready' ? (
        <ReadyWeek {...week} data={state.data} />
      ) : (
        <LoadStatus kind={state.kind} what="your week" retry={retry} />
      )}
    </main>
  );
}
